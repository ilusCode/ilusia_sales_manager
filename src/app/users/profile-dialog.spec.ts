import { TestBed } from '@angular/core/testing';
import { Api } from '../data/api';
import { open, TestApi } from '../data/test-api';
import { TestScreen } from '../data/test-screen';
import { noPermissions } from './permissions';
import { ProfileDialog } from './profile-dialog';
import { User } from './user';

describe('ProfileDialog', () => {
  beforeEach(() => open(new TestApi()));

  async function prepare() {
    const screen = await TestScreen.open(ProfileDialog);
    screen.component.open();
    await screen.settle();
    return screen;
  }

  function signIn(user: Partial<User>): void {
    (TestBed.inject(Api) as unknown as TestApi).user.update((u) => ({ ...u!, ...user }));
  }

  it('shows who is signed in, and that an administrator may do everything', async () => {
    const screen = await prepare();
    expect(screen.isOpen()).toBe(true);
    const text = screen.text('dialog');
    expect(text).toContain('Ana');
    expect(text).toContain('ana');
    expect(text).toContain('Administrador');
    expect(text).toContain('Todo, también administrar los usuarios');
    expect(screen.texts('dialog .actions button')).toEqual(['Cambiar contraseña']);
    await screen.press('Cerrar');
    expect(screen.isOpen()).toBe(false);
  });

  it('shows an employee only the sections they may reach', async () => {
    signIn({
      role: 'employee',
      permissions: { ...noPermissions(), sales: 'edit', inventory: 'view', backups: 'edit' },
    });
    const screen = await prepare();
    const rows = [...screen.element.querySelectorAll('.permissions div')].map(
      (r) =>
        `${r.querySelector('dt')!.textContent!.trim()} ${r.querySelector('dd')!.textContent!.trim()}`,
    );
    expect(rows).toContain('Ventas Modificar');
    expect(rows).toContain('Inventario Ver');
    expect(rows).toContain('Respaldos Crear');
    expect(rows).toHaveLength(3);
    expect(screen.text('dialog')).not.toContain('Caja');
    expect(screen.text('dialog')).not.toContain('Sin acceso');
    expect(screen.text('dialog')).toContain('Empleado');
  });

  it('tells an employee without any section so', async () => {
    signIn({ role: 'employee', permissions: noPermissions() });
    const screen = await prepare();
    expect(screen.element.querySelectorAll('.permissions div')).toHaveLength(0);
    expect(screen.text('dialog')).toContain('Por ahora no tiene acceso a ninguna sección.');
  });

  it('closes and asks for the password dialog', async () => {
    const screen = await prepare();
    const asked = vi.fn();
    screen.component.changePassword.subscribe(asked);
    await screen.press('Cambiar contraseña');
    expect(screen.isOpen()).toBe(false);
    expect(asked).toHaveBeenCalledTimes(1);
  });
});
