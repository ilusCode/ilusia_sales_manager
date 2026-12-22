import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Customer, customerMatches } from '../customer';
import { CustomerPicker, MAX_MATCHES, placeList } from './customer-picker';

function customer(id: string, name: string, phone = '', email = ''): Customer {
  return { id, name, phone, email, address: '', createdAt: '', updatedAt: '' };
}

const customers = [
  customer('1', 'Ana López', '5512345678'),
  customer('2', 'María Pérez', '3398765432', 'maria@correo.mx'),
  customer('3', 'Mario Ruiz'),
];

@Component({
  imports: [CustomerPicker],
  template: `
    <label for="customer">Cliente</label>
    <app-customer-picker
      inputId="customer"
      [customers]="list()"
      [(value)]="chosen"
      noneText="Público en general"
    />
  `,
})
class Host {
  readonly list = signal(customers);
  readonly chosen = signal('');
}

describe('customerMatches', () => {
  it('finds by name without case or accents, by email, and by phone however it is typed', () => {
    const [ana, maria] = customers;
    expect(customerMatches(maria, 'maria')).toBe(true);
    expect(customerMatches(maria, 'PÉREZ')).toBe(true);
    expect(customerMatches(maria, 'correo.mx')).toBe(true);
    expect(customerMatches(ana, '55 1234')).toBe(true);
    expect(customerMatches(ana, '(55) 12-34')).toBe(true);
    expect(customerMatches(ana, 'maria')).toBe(false);
    expect(customerMatches(ana, '')).toBe(true);
  });
});

describe('placeList', () => {
  const rect = (left: number, top: number, width: number, height: number) =>
    ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect;

  it('floats below the field, at least 320 px wide, tall enough for every match', () => {
    expect(placeList(rect(700, 200, 270, 44), 1280, 800)).toEqual({
      left: 700,
      width: 320,
      top: 248,
      maxHeight: 362,
    });
  });

  it('stays inside the window, and goes above the field when there is more room there', () => {
    expect(placeList(rect(1100, 700, 160, 44), 1280, 800)).toEqual({
      left: 952,
      width: 320,
      bottom: 104,
      maxHeight: 362,
    });
    expect(placeList(rect(8, 100, 360, 44), 375, 700).width).toBe(359);
  });
});

describe('CustomerPicker', () => {
  async function open() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    /** The search field, when it is shown. */
    const field = () => element.querySelector<HTMLInputElement>('input#customer')!;
    /** The chosen customer's card, when it is shown. */
    const card = () => element.querySelector<HTMLButtonElement>('button#customer');
    const cardLines = () => [...card()!.children].map((line) => line.textContent!.trim());
    const settle = () => fixture.whenStable();
    const type = async (text: string) => {
      field().value = text;
      field().dispatchEvent(new Event('input'));
      await settle();
    };
    const key = async (name: string) => {
      const event = new KeyboardEvent('keydown', { key: name, cancelable: true });
      field().dispatchEvent(event);
      await settle();
      return event;
    };
    const blur = async () => {
      field().dispatchEvent(new Event('blur'));
      await settle();
    };
    const options = () =>
      [...element.querySelectorAll<HTMLElement>('[role="option"]')].map((o) =>
        o.children.length
          ? [...o.children]
              .map((part) => part.textContent!.trim())
              .filter(Boolean)
              .join(' ')
          : o.textContent!.trim(),
      );
    const choose = async (id: string) => {
      fixture.componentInstance.chosen.set(id);
      await settle();
    };
    return { fixture, element, field, card, cardLines, type, key, blur, options, settle, choose };
  }

  it('is labelled, and says who it is for when no one is chosen', async () => {
    const { field, card, element } = await open();
    expect(element.querySelector('label')!.htmlFor).toBe(field().id);
    expect(field().getAttribute('role')).toBe('combobox');
    expect(field().placeholder).toBe('Público en general');
    expect(field().getAttribute('aria-expanded')).toBe('false');
    expect(card()).toBeNull();
  });

  it('lists the customers that match what is typed, and picks one with a click', async () => {
    const { fixture, field, element, card, cardLines, type, options, settle } = await open();
    await type('mari');
    expect(field().getAttribute('aria-expanded')).toBe('true');
    expect(options()).toEqual(['María Pérez 33 9876 5432', 'Mario Ruiz']);

    element.querySelectorAll<HTMLElement>('[role="option"]')[0].click();
    await settle();
    expect(fixture.componentInstance.chosen()).toBe('2');
    expect(options()).toEqual([]);
    expect(cardLines()).toEqual(['María Pérez', '33 9876 5432']);
    expect(card()!.getAttribute('aria-label')).toBe(
      'Cliente: María Pérez · 33 9876 5432. Cambiar cliente',
    );
    expect(document.activeElement).toBe(card());
  });

  it('shows the card of a customer chosen elsewhere, without a phone line if they have none', async () => {
    const { card, cardLines, choose } = await open();
    await choose('3');
    expect(cardLines()).toEqual(['Mario Ruiz']);
    await choose('');
    expect(card()).toBeNull();
  });

  it('turns the card back into the field, with the list open and the customer first and marked', async () => {
    const { fixture, element, field, card, cardLines, type, options, settle, choose, blur } =
      await open();
    await choose('1');
    card()!.click();
    await settle();
    expect(card()).toBeNull();
    expect(document.activeElement).toBe(field());
    expect(options()).toEqual(['Ana López 55 1234 5678', 'María Pérez 33 9876 5432', 'Mario Ruiz']);
    const [chosen, other] = element.querySelectorAll<HTMLElement>('[role="option"]');
    expect(chosen.getAttribute('aria-selected')).toBe('true');
    expect(chosen.querySelector('app-icon')).not.toBeNull();
    expect(other.getAttribute('aria-selected')).toBe('false');
    expect(other.querySelector('app-icon')).toBeNull();

    await type('mario');
    await blur();
    expect(fixture.componentInstance.chosen()).toBe('1');
    expect(cardLines()).toEqual(['Ana López', '55 1234 5678']);
  });

  it('finds by phone, and says when no one matches', async () => {
    const { field, type, options } = await open();
    await type('55 12');
    expect(options()).toEqual(['Ana López 55 1234 5678']);
    await type('Zoe');
    expect(options()).toEqual(['Ningún cliente coincide.']);
    expect(field().hasAttribute('aria-activedescendant')).toBe(false);
  });

  it('moves with the arrows, picks with Enter and closes with Escape', async () => {
    const { fixture, field, card, type, key, options, settle } = await open();
    await type('mar');
    expect(field().getAttribute('aria-activedescendant')).toBe('customer-option-0');
    await key('ArrowDown');
    expect(field().getAttribute('aria-activedescendant')).toBe('customer-option-1');
    await key('ArrowDown');
    expect(field().getAttribute('aria-activedescendant')).toBe('customer-option-0');
    await key('ArrowUp');
    const enter = await key('Enter');
    expect(enter.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.chosen()).toBe('3');

    card()!.click();
    await settle();
    await type('ana');
    await key('Escape');
    expect(options()).toEqual([]);
    expect(fixture.componentInstance.chosen()).toBe('3');
    expect(field().value).toBe('Mario Ruiz');
  });

  it('chooses none when the text is erased and the field is left', async () => {
    const { fixture, card, type, blur, settle, choose } = await open();
    await choose('1');
    card()!.click();
    await settle();
    await type('');
    await blur();
    expect(fixture.componentInstance.chosen()).toBe('');
    expect(card()).toBeNull();
  });

  it('removes the customer with its button, and lists at most a few', async () => {
    const { fixture, element, field, card, options, settle, choose } = await open();
    await choose('2');
    const clear = element.querySelector<HTMLButtonElement>('button[aria-label="Quitar cliente"]')!;
    clear.click();
    await settle();
    expect(fixture.componentInstance.chosen()).toBe('');
    expect(card()).toBeNull();
    expect(field().value).toBe('');
    expect(document.activeElement).toBe(field());
    expect(element.querySelector('button')).toBeNull();

    fixture.componentInstance.list.set(
      Array.from({ length: MAX_MATCHES + 3 }, (_, i) => customer(`${i}`, `Cliente ${i}`)),
    );
    field().click();
    await settle();
    expect(options().length).toBe(MAX_MATCHES);
  });
});
