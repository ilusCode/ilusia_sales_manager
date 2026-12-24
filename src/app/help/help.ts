import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../data/api';
import { Icon } from '../icon';
import { normalize } from '../text';
import { EmptyState } from '../ui/empty-state';
import { SearchInput } from '../ui/search-input';
import { Access } from '../users/access';
import { HelpEntry, ICONS, SECTIONS_HELP, STATES, WORDS } from './help-content';
import { helpAudience, helpName } from './help-link';

/** The four parts of the page, in order, for the links at the top. */
const PARTS = [
  { id: 'help-icons', name: 'Íconos' },
  { id: 'help-states', name: 'Estados y etiquetas' },
  { id: 'help-sections', name: 'Secciones' },
  { id: 'help-words', name: 'Palabras' },
] as const;

/**
 * «Ayuda», at /help: what each icon, label, section and word of the app means. Each person sees
 * only what belongs to the sections they may reach, and the search finds any of it. With
 * `?section=orders`, as the «?» of each page opens it, only what belongs to that section.
 */
@Component({
  selector: 'app-help',
  imports: [EmptyState, Icon, RouterLink, SearchInput],
  template: `
    <div class="page-header">
      <h1>{{ only() ? 'Ayuda de ' + onlyName() : 'Ayuda' }}</h1>
      @if (only()) {
        <a class="button secondary" routerLink="/help">Ver toda la ayuda</a>
      }
    </div>
    <div class="tools">
      <input appSearch [(query)]="search" placeholder="Buscar en la ayuda" />
      <nav aria-label="Partes de la ayuda">
        @for (p of parts(); track p.id) {
          <button type="button" class="button secondary" (click)="jump(p.id)">
            {{ p.name }}
          </button>
        }
      </nav>
    </div>

    @if (!parts().length) {
      <app-empty-state clearText="Quitar búsqueda" (clear)="search.set('')">
        Nada en la ayuda coincide con «{{ search() }}».
      </app-empty-state>
    }

    @if (icons().length) {
      <section class="panel" id="help-icons" aria-labelledby="help-icons-title">
        <h2 id="help-icons-title">Íconos</h2>
        <p class="lead">
          Los botones con un ícono dicen lo que hacen al dejar el puntero encima o al mantenerlos
          presionados.
        </p>
        <ul>
          @for (e of icons(); track e.title) {
            <li>
              <span class="symbol"><app-icon [name]="e.icon" /></span>
              <div>
                <strong>{{ e.title }}</strong>
                <p>{{ e.text }}</p>
              </div>
            </li>
          }
        </ul>
      </section>
    }

    @if (states().length) {
      <section class="panel" id="help-states" aria-labelledby="help-states-title">
        <h2 id="help-states-title">Estados y etiquetas</h2>
        <p class="lead">
          Así se ven en las listas y en cada página. Su color dice qué tan urgente es.
        </p>
        <ul>
          @for (e of states(); track e.title) {
            <li>
              <span class="symbol">
                @if (e.icon) {
                  <span class="badge" [class]="e.look" aria-hidden="true">
                    <app-icon [name]="e.icon" />
                  </span>
                } @else {
                  <span class="badge" [class]="e.look" aria-hidden="true">{{ e.title }}</span>
                }
              </span>
              <div>
                <strong>{{ e.title }}</strong>
                <p>{{ e.text }}</p>
              </div>
            </li>
          }
        </ul>
      </section>
    }

    @if (sections().length) {
      <section class="panel" id="help-sections" aria-labelledby="help-sections-title">
        <h2 id="help-sections-title">Secciones</h2>
        <ul>
          @for (e of sections(); track e.title) {
            <li>
              <span class="symbol">
                <span class="tile" [style.--tile]="e.color"><app-icon [name]="e.icon" /></span>
              </span>
              <div>
                <strong>{{ e.title }}</strong>
                <p>{{ e.text }}</p>
              </div>
            </li>
          }
        </ul>
      </section>
    }

    @if (words().length) {
      <section class="panel" id="help-words" aria-labelledby="help-words-title">
        <h2 id="help-words-title">Palabras</h2>
        <dl>
          @for (e of words(); track e.title) {
            <div>
              <dt>{{ e.title }}</dt>
              <dd>{{ e.text }}</dd>
            </div>
          }
        </dl>
      </section>
    }
  `,
  styles: `
    .tools {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-bottom: 1.5rem;

      input {
        flex: 1 1 18rem;
        width: auto;
      }
    }

    nav {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .panel {
      max-width: 60rem;
      margin-bottom: 1.5rem;
      padding: 1.25rem;
      scroll-margin-top: calc(var(--header-height, 0px) + 1rem);
    }

    h2 {
      margin: 0 0 0.25rem;
      font-size: 1.15rem;
    }

    .lead {
      margin: 0 0 0.75rem;
      color: var(--text-muted);
    }

    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(22rem, 100%), 1fr));
      gap: 0 1.5rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 0.65rem 0;
      border-bottom: 1px solid var(--border);
    }

    .symbol {
      display: flex;
      flex: none;
      justify-content: center;
      width: 6.5rem;
      color: var(--accent);
    }

    li p,
    dd {
      margin: 0.15rem 0 0;
      color: var(--text-muted);
    }

    .badge {
      white-space: normal;
      text-align: center;
    }

    .tile {
      display: grid;
      place-items: center;
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 10px;
      background: var(--tile);
      color: #fff;
    }

    dl {
      display: grid;
      margin: 0;
    }

    dl > div {
      padding: 0.65rem 0;
      border-bottom: 1px solid var(--border);
    }

    dt {
      font-weight: 600;
    }
  `,
})
export class HelpPage {
  private readonly access = inject(Access);
  private readonly user = inject(Api).user;

  /** From the address: the section whose help alone is shown, if it is one. */
  readonly section = input<string>();
  protected readonly only = computed(() => helpAudience(`/${this.section() ?? ''}`));
  protected readonly onlyName = computed(() => {
    const only = this.only();
    return only ? helpName(only) : '';
  });

  protected readonly search = signal('');

  protected readonly icons = computed(() => this.shown(ICONS));
  protected readonly states = computed(() => this.shown(STATES));
  protected readonly sections = computed(() => this.shown(SECTIONS_HELP));
  protected readonly words = computed(() => this.shown(WORDS));

  /** The links to the parts that have something to show. */
  protected readonly parts = computed(() => {
    const counts = [this.icons(), this.states(), this.sections(), this.words()];
    return PARTS.filter((_, i) => counts[i].length);
  });

  protected jump(id: string): void {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  }

  /**
   * What this person may see of `entries`, of the section asked for if there is one, and of that,
   * what matches the search.
   */
  private shown<T extends HelpEntry>(entries: readonly T[]): T[] {
    const text = normalize(this.search());
    const only = this.only();
    return entries.filter(
      (e) =>
        this.mayRead(e) &&
        (!only || e.audience === only) &&
        (!text || normalize(`${e.title} ${e.text}`).includes(text)),
    );
  }

  private mayRead({ audience, needsEdit }: HelpEntry): boolean {
    if (!audience) return true;
    if (audience === 'users') return this.user()?.role === 'admin';
    return this.access.can(audience, needsEdit ? 'edit' : 'view');
  }
}
