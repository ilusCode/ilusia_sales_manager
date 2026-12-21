import { Component, computed, inject } from '@angular/core';
import { Api } from '../../data/api';
import { Access } from '../access';
import { PasswordPrompt } from '../password-dialog';
import { levelName, Section, SECTIONS } from '../permissions';
import { ROLES } from '../user';

/**
 * «Mi perfil», at /profile: what the app knows of whoever is signed in, their name, user, role and
 * the sections they may reach, and from it they can change their password.
 */
@Component({
  selector: 'app-profile',
  template: `
    <div class="page-header">
      <h1>Mi perfil</h1>
      <button class="button" type="button" (click)="changePassword()">Cambiar contraseña</button>
    </div>
    @if (user(); as u) {
      <div class="cards">
        <section class="panel" aria-labelledby="profile-data">
          <h2 id="profile-data">Datos</h2>
          <dl>
            <div>
              <dt>Nombre</dt>
              <dd>{{ u.name }}</dd>
            </div>
            <div>
              <dt>Usuario</dt>
              <dd>{{ u.username }}</dd>
            </div>
            <div>
              <dt>Rol</dt>
              <dd>{{ roleName() }}</dd>
            </div>
          </dl>
        </section>
        <section class="panel" aria-labelledby="profile-access">
          <h2 id="profile-access">Qué puede hacer</h2>
          @if (u.role === 'admin') {
            <p>Todo, también administrar los usuarios y restaurar los respaldos.</p>
          } @else if (permissions().length) {
            <dl class="permissions">
              @for (p of permissions(); track p.section) {
                <div>
                  <dt>{{ p.name }}</dt>
                  <dd>{{ p.levelName }}</dd>
                </div>
              }
            </dl>
          } @else {
            <p>Por ahora no tiene acceso a ninguna sección.</p>
          }
        </section>
      </div>
    }
  `,
  styles: `
    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(20rem, 100%), 1fr));
      align-items: start;
      gap: 1.5rem;
      max-width: 52rem;
    }

    .panel {
      padding: 1rem 1.25rem;
    }

    h2 {
      margin: 0 0 0.5rem;
      font-size: 1rem;
    }

    p {
      margin: 0;
      color: var(--text-muted);
    }

    dl {
      display: grid;
      margin: 0;
    }

    dl > div {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.45rem 0;
      border-bottom: 1px solid var(--border);

      &:last-child {
        border-bottom: 0;
      }
    }

    dt {
      color: var(--text-muted);
    }

    dd {
      margin: 0;
      font-weight: 600;
      text-align: right;
      overflow-wrap: anywhere;
    }

    .permissions dd {
      font-weight: 400;
    }
  `,
})
export class ProfilePage {
  private readonly api = inject(Api);
  private readonly access = inject(Access);
  private readonly password = inject(PasswordPrompt);

  protected readonly user = this.api.user;
  protected readonly roleName = computed(() => {
    const role = this.user()?.role;
    return role ? ROLES[role] : '';
  });
  /** The sections they may reach, in the order of the menu, with how far they may go in each. */
  protected readonly permissions = computed(() => {
    const permissions = this.access.permissions();
    return (Object.keys(SECTIONS) as Section[])
      .filter((section) => permissions[section] !== 'none')
      .map((section) => ({
        section,
        name: SECTIONS[section].name,
        levelName: levelName(section, permissions[section]),
      }));
  });

  protected changePassword(): void {
    this.password.open();
  }
}
