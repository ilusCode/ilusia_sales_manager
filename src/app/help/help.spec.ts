import { TestBed } from '@angular/core/testing';
import { Api } from '../data/api';
import { open, TestApi } from '../data/test-api';
import { TestScreen } from '../data/test-screen';
import { noPermissions, SECTIONS } from '../users/permissions';
import { User } from '../users/user';
import { ICONS, SECTIONS_HELP, STATES, WORDS } from './help-content';
import { HelpPage } from './help';

describe('HelpPage', () => {
  beforeEach(() => open(new TestApi()));

  function signIn(user: Partial<User>): void {
    (TestBed.inject(Api) as unknown as TestApi).user.update((u) => ({ ...u!, ...user }));
  }

  /** The titles shown in a part of the page. */
  function titles(screen: TestScreen<HelpPage>, part: string): string[] {
    return [...screen.element.querySelectorAll(`#help-${part} strong, #help-${part} dt`)].map((t) =>
      t.textContent!.trim(),
    );
  }

  it('names only icons, colours and sections that exist', async () => {
    const audiences = new Set([...Object.keys(SECTIONS), 'users']);
    const looks = new Set(['warning', 'info', 'success', 'danger', 'neutral']);
    for (const e of [...ICONS, ...STATES, ...SECTIONS_HELP, ...WORDS]) {
      expect(e.title && e.text, e.title).toBeTruthy();
      if (e.audience) expect(audiences.has(e.audience), e.title).toBe(true);
    }
    for (const e of STATES) expect(looks.has(e.look), e.title).toBe(true);
    const screen = await TestScreen.open(HelpPage);
    for (const path of screen.element.querySelectorAll('app-icon path')) {
      expect(path.getAttribute('d')).toBeTruthy();
    }
  });

  it('shows an administrator all four parts, with every entry', async () => {
    const screen = await TestScreen.open(HelpPage);
    expect(screen.text('h1')).toBe('Ayuda');
    expect(screen.texts('h2')).toEqual(['Íconos', 'Estados y etiquetas', 'Secciones', 'Palabras']);
    expect(titles(screen, 'icons').length).toBe(ICONS.length);
    expect(titles(screen, 'states').length).toBe(STATES.length);
    expect(titles(screen, 'sections')).toEqual(SECTIONS_HELP.map((s) => s.title));
    expect(titles(screen, 'words').length).toBe(WORDS.length);
    expect(screen.texts('nav button')).toEqual([
      'Íconos',
      'Estados y etiquetas',
      'Secciones',
      'Palabras',
    ]);
  });

  it('shows an employee only what belongs to the sections they may reach', async () => {
    signIn({ role: 'employee', permissions: { ...noPermissions(), sales: 'view' } });
    const screen = await TestScreen.open(HelpPage);
    expect(titles(screen, 'sections')).toEqual(['Inicio', 'Ventas']);
    const states = titles(screen, 'states');
    expect(states).toContain('Pendiente de pago');
    expect(states).not.toContain('Por preparar');
    expect(states).not.toContain('Agotado');
    const icons = titles(screen, 'icons');
    expect(icons).toContain('Registrar pago');
    expect(icons).not.toContain('Devolver productos');
    expect(icons).not.toContain('Entregar');
    expect(icons).not.toContain('Restaurar');
    expect(titles(screen, 'words')).toContain('Folio');
    expect(titles(screen, 'words')).not.toContain('Anticipo');
  });

  it('explains the buttons that change things only to who may change that section', async () => {
    signIn({
      role: 'employee',
      permissions: { ...noPermissions(), sales: 'edit', orders: 'view' },
    });
    const screen = await TestScreen.open(HelpPage);
    const icons = titles(screen, 'icons');
    expect(icons).toContain('Devolver productos');
    expect(icons).not.toContain('Entregar');
    expect(icons).not.toContain('Todavía no lo contacto');
    expect(titles(screen, 'states')).toContain('Por preparar');
  });

  it('finds any entry by its name or meaning, without minding accents', async () => {
    const screen = await TestScreen.open(HelpPage);
    await screen.write('input[appSearch]', 'anticipo');
    expect(titles(screen, 'icons')).toEqual(['Eliminar o quitar', 'Registrar pago']);
    expect(titles(screen, 'words')).toEqual(['Anticipo']);
    expect(titles(screen, 'sections')).toEqual(['Pedidos']);
    expect(screen.element.querySelector('#help-states')).toBeNull();
    expect(screen.texts('nav button')).toEqual(['Íconos', 'Secciones', 'Palabras']);

    await screen.write('input[appSearch]', 'xyz');
    expect(screen.texts('h2')).toEqual([]);
    expect(screen.text()).toContain('Nada en la ayuda coincide con «xyz».');
    await screen.press('Quitar búsqueda');
    expect(screen.texts('h2').length).toBe(4);
  });

  it('shows each label in its colour, and moves to a part from the links', async () => {
    const screen = await TestScreen.open(HelpPage);
    const overdue = [...screen.element.querySelectorAll('#help-states li')].find(
      (li) => li.querySelector('strong')!.textContent!.trim() === 'Vencida',
    )!;
    expect(overdue.querySelector('.badge')!.className).toContain('danger');
    const scroll = vi.fn();
    screen.element.querySelector<HTMLElement>('#help-words')!.scrollIntoView = scroll;
    await screen.press('Palabras');
    expect(scroll).toHaveBeenCalled();
  });

  it('shows only the help of the section the «?» of a page asks for', async () => {
    const screen = await TestScreen.open(HelpPage, { section: 'orders' });
    expect(screen.text('h1')).toBe('Ayuda de Pedidos');
    expect(titles(screen, 'sections')).toEqual(['Pedidos']);
    const states = titles(screen, 'states');
    expect(states).toContain('Por preparar');
    expect(states).not.toContain('Vencida');
    expect(titles(screen, 'icons')).toContain('Entregar');
    expect(titles(screen, 'icons')).not.toContain('Nuevo');
    expect(titles(screen, 'words')).toEqual(['Anticipo']);
    const all = screen.element.querySelector<HTMLAnchorElement>('.page-header a')!;
    expect(all.textContent!.trim()).toBe('Ver toda la ayuda');
    expect(all.getAttribute('href')).toBe('/help');
  });

  it('shows all of the help for a section that does not exist', async () => {
    const screen = await TestScreen.open(HelpPage, { section: 'nothing' });
    expect(screen.text('h1')).toBe('Ayuda');
    expect(titles(screen, 'sections')).toEqual(SECTIONS_HELP.map((s) => s.title));
    expect(screen.element.querySelector('.page-header a')).toBeNull();
  });
});
