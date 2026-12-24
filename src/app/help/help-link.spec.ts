import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { open, TestApi } from '../data/test-api';
import { TestScreen } from '../data/test-screen';
import { helpAudience, helpName, HelpLink } from './help-link';

describe('helpAudience', () => {
  it('finds the section of a page in its address', () => {
    expect(helpAudience('/orders')).toBe('orders');
    expect(helpAudience('/orders/12/edit')).toBe('orders');
    expect(helpAudience('/inventory/purchases/3')).toBe('inventory');
    expect(helpAudience('/sales?page=2')).toBe('sales');
    expect(helpAudience('/users/new')).toBe('users');
  });

  it('finds none outside the sections', () => {
    expect(helpAudience('/')).toBeUndefined();
    expect(helpAudience('/profile')).toBeUndefined();
    expect(helpAudience('/help')).toBeUndefined();
    expect(helpAudience('/constructor')).toBeUndefined();
  });

  it('calls each section as the menu does', () => {
    expect(helpName('cash')).toBe('Caja');
    expect(helpName('users')).toBe('Usuarios');
  });
});

describe('HelpLink', () => {
  beforeEach(() => open(new TestApi()));

  async function openAt(url: string): Promise<TestScreen<HelpLink>> {
    vi.spyOn(TestBed.inject(Router), 'url', 'get').mockReturnValue(url);
    return TestScreen.open(HelpLink);
  }

  it('opens the help of the section of the page', async () => {
    const screen = await openAt('/orders/7');
    const link = screen.element.querySelector('a')!;
    expect(link.getAttribute('href')).toBe('/help?section=orders');
    expect(link.getAttribute('aria-label')).toBe('Ayuda de Pedidos');
    expect(link.dataset['tooltip']).toBe('Ayuda de Pedidos');
  });

  it('is not shown outside the sections', async () => {
    const screen = await openAt('/profile');
    expect(screen.element.querySelector('a')).toBeNull();
  });
});
