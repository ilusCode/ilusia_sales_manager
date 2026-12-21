import { TestBed } from '@angular/core/testing';
import { Api } from '../../data/api';
import { open, TestApi } from '../../data/test-api';
import { TestScreen } from '../../data/test-screen';
import { PasswordPrompt } from '../password-dialog';
import { noPermissions } from '../permissions';
import { User } from '../user';
import { ProfilePage } from './profile';

describe('ProfilePage', () => {
  beforeEach(() => open(new TestApi()));

  function signIn(user: Partial<User>): void {
    (TestBed.inject(Api) as unknown as TestApi).user.update((u) => ({ ...u!, ...user }));
  }

  /** Each section shown, with its level. */
  function rows(screen: TestScreen<ProfilePage>): string[] {
    return [...screen.element.querySelectorAll('.permissions div')].map(
      (r) =>
        `${r.querySelector('dt')!.textContent!.trim()} ${r.querySelector('dd')!.textContent!.trim()}`,
    );
  }

  it('shows who is signed in, and that an administrator may do everything', async () => {
    const screen = await TestScreen.open(ProfilePage);
    expect(screen.text('h1')).toBe('Mi perfil');
    const text = screen.text();
    expect(text).toContain('Ana');
    expect(text).toContain('ana');
    expect(text).toContain('Administrador');
    expect(text).toContain('Todo, también administrar los usuarios');
  });

  it('shows an employee only the sections they may reach', async () => {
    signIn({
      role: 'employee',
      permissions: { ...noPermissions(), sales: 'edit', inventory: 'view', backups: 'edit' },
    });
    const screen = await TestScreen.open(ProfilePage);
    expect(rows(screen)).toEqual(['Ventas Modificar', 'Inventario Ver', 'Respaldos Crear']);
    expect(screen.text()).toContain('Empleado');
    expect(screen.text()).not.toContain('Sin acceso');
  });

  it('tells an employee without any section so', async () => {
    signIn({ role: 'employee', permissions: noPermissions() });
    const screen = await TestScreen.open(ProfilePage);
    expect(rows(screen)).toEqual([]);
    expect(screen.text()).toContain('Por ahora no tiene acceso a ninguna sección.');
  });

  it('opens the password dialog of the app', async () => {
    const opened = vi.fn();
    TestBed.inject(PasswordPrompt).register(opened);
    const screen = await TestScreen.open(ProfilePage);
    await screen.press('Cambiar contraseña');
    expect(opened).toHaveBeenCalledTimes(1);
  });
});
