import { Component, computed, inject, output, viewChild } from '@angular/core';
import { Api } from '../data/api';
import { Dialog } from '../ui/dialog';
import { Access } from './access';
import { levelName, Section, SECTIONS } from './permissions';
import { ROLES } from './user';

/**
 * Shows whoever is signed in what the app knows of them: their name, user, role and what they may
 * do in each section. Opened with `open()`; from it they can also change their password.
 */
@Component({
  selector: 'app-profile-dialog',
  imports: [Dialog],
  template: `
    <app-dialog #dialog heading="Mi perfil">
      @if (user(); as u) {
        <dl class="details">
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
        <h3 class="title">Qué puede hacer</h3>
        @if (u.role === 'admin') {
          <p class="note">Todo, también administrar los usuarios y restaurar los respaldos.</p>
        } @else {
          <dl class="permissions">
            @for (p of permissions(); track p.section) {
              <div>
                <dt>{{ p.name }}</dt>
                <dd [class.none]="p.level === 'none'">{{ p.levelName }}</dd>
              </div>
            }
          </dl>
        }
      }
      <div class="actions">
        <button class="button" type="button" (click)="askPassword()">Cambiar contraseña</button>
        <button class="button secondary" type="button" (click)="dialog.close()">Cerrar</button>
      </div>
    </app-dialog>
  `,
  styles: `
    dl {
      display: grid;
      margin: 0;
    }

    dl > div {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.4rem 0;
      border-bottom: 1px solid var(--border);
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

    .none {
      color: var(--text-muted);
    }

    h3.title {
      font-size: 1rem;
    }

    .note {
      margin: 0;
    }
  `,
})
export class ProfileDialog {
  private readonly api = inject(Api);
  private readonly access = inject(Access);
  private readonly dialog = viewChild.required<Dialog>('dialog');

  /** They chose to change their password: the dialog for it is elsewhere. */
  readonly changePassword = output();

  protected readonly user = this.api.user;
  protected readonly roleName = computed(() => {
    const role = this.user()?.role;
    return role ? ROLES[role] : '';
  });
  /** Each section, in the order of the menu, with how far they may go in it. */
  protected readonly permissions = computed(() => {
    const permissions = this.access.permissions();
    return (Object.keys(SECTIONS) as Section[]).map((section) => ({
      section,
      name: SECTIONS[section].name,
      level: permissions[section],
      levelName: levelName(section, permissions[section]),
    }));
  });

  open(): void {
    this.dialog().open();
  }

  protected askPassword(): void {
    this.dialog().close();
    this.changePassword.emit();
  }
}
