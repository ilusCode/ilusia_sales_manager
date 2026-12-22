import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  signal,
} from '@angular/core';
import { Icon } from '../../icon';
import { IconButton } from '../../ui/icon-button';
import { Customer, customerMatches, phoneText } from '../customer';

/** Who can be chosen: a customer, or one kept in an order after being removed, without an email. */
export type CustomerChoice = Pick<Customer, 'id' | 'name' | 'phone'> & { email?: string };

/** At most this many matches are listed; typing more narrows them down. */
export const MAX_MATCHES = 8;

/** Where the list floats, in the window: below the field, or above it if there is more room. */
interface Place {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
}

/** The list is at least this wide, even when the field is narrower. */
const MIN_WIDTH = 320;
const GAP = 4;
const MARGIN = 8;
/** Room for every match without scrolling. */
const TALLEST = MAX_MATCHES * 44 + 10;

/** Where to show the list for a field at `field`, in a window of `width` × `height`. */
export function placeList(field: DOMRect, width: number, height: number): Place {
  const listWidth = Math.min(Math.max(field.width, MIN_WIDTH), width - 2 * MARGIN);
  const left = Math.max(MARGIN, Math.min(field.left, width - MARGIN - listWidth));
  const below = height - field.bottom - GAP - MARGIN;
  const above = field.top - GAP - MARGIN;
  return below >= Math.min(TALLEST, 200) || below >= above
    ? { left, width: listWidth, top: field.bottom + GAP, maxHeight: Math.min(TALLEST, below) }
    : {
        left,
        width: listWidth,
        bottom: height - field.top + GAP,
        maxHeight: Math.min(TALLEST, above),
      };
}

/**
 * Chooses a customer by typing part of their name, email or phone: a field that lists the
 * customers that match, picked with a click, or with the arrows and Enter.
 * `<app-customer-picker inputId="customer" [customers]="list" [(value)]="id" noneText="…" />`.
 */
@Component({
  selector: 'app-customer-picker',
  imports: [Icon, IconButton],
  template: `
    <app-icon name="search" class="search" />
    @if (card(); as c) {
      <button
        type="button"
        class="card"
        [id]="inputId()"
        [attr.aria-label]="'Cliente: ' + shown() + '. Cambiar cliente'"
        (click)="edit()"
      >
        <span class="name">{{ c.name }}</span>
        @if (c.phone) {
          <small>{{ phoneText(c.phone) }}</small>
        }
      </button>
    } @else {
      <input
        #field
        [id]="inputId()"
        type="text"
        role="combobox"
        autocomplete="off"
        aria-autocomplete="list"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="listId()"
        [attr.aria-activedescendant]="open() && active() >= 0 ? optionId(active()) : null"
        [placeholder]="selected() ? '' : noneText()"
        [value]="typing() ? text() : shown()"
        (input)="type(field.value)"
        (focus)="editing.set(true); field.select()"
        (click)="openList()"
        (keydown)="key($event)"
        (blur)="leave()"
      />
    }
    @if (selected()) {
      <button
        appIconButton
        icon="close"
        tooltip="Quitar cliente"
        class="clear"
        type="button"
        (click)="clear()"
      ></button>
    }
    @if (open()) {
      <ul
        [id]="listId()"
        role="listbox"
        aria-label="Clientes"
        [style.left.px]="place()?.left"
        [style.width.px]="place()?.width"
        [style.top.px]="place()?.top"
        [style.bottom.px]="place()?.bottom"
        [style.max-height.px]="place()?.maxHeight"
        [style.visibility]="place() ? null : 'hidden'"
      >
        @for (c of matches(); track c.id; let i = $index) {
          <li
            [id]="optionId(i)"
            role="option"
            [attr.aria-selected]="c.id === value()"
            [class.active]="i === active()"
            (mousedown)="$event.preventDefault()"
            (click)="pick(c)"
          >
            <span class="name">{{ c.name }}</span>
            @if (c.phone) {
              <small>{{ phoneText(c.phone) }}</small>
            }
            @if (c.id === value()) {
              <app-icon name="check" class="check" />
            }
          </li>
        } @empty {
          <li class="none" role="option" aria-disabled="true">Ningún cliente coincide.</li>
        }
      </ul>
    }
  `,
  styles: `
    :host {
      position: relative;
      display: block;
      flex: 1;
      min-width: 0;
    }
    .search {
      position: absolute;
      top: 50%;
      left: 0.75rem;
      color: var(--text-muted);
      transform: translateY(-50%);
      pointer-events: none;
    }
    input {
      width: 100%;
      padding-right: 2.75rem;
      padding-left: 2.6rem;
    }
    /* The chosen customer, on two lines: the name, whole, and the phone below. */
    .card {
      display: flex;
      flex-direction: column;
      justify-content: center;
      width: 100%;
      min-height: 2.75rem;
      box-sizing: border-box;
      padding: 0.35rem 2.75rem 0.35rem 2.6rem;
      border: 1px solid #8b95a3;
      border-radius: 6px;
      background: var(--surface);
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: text;
    }
    .name {
      overflow-wrap: anywhere;
    }
    /* Inside the field: as tall as the field allows, so it never sticks out. */
    .clear {
      position: absolute;
      top: 50%;
      right: 3px;
      height: calc(2.75rem - 6px);
      transform: translateY(-50%);
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
      aspect-ratio: 1;
      padding: 0;
      color: var(--text-muted);
      --icon-size: 18px;
    }
    /* Fixed, so the panel around the field, which may scroll, does not cut it. */
    ul {
      position: fixed;
      z-index: 30;
      box-sizing: border-box;
      margin: 0;
      padding: 0.25rem;
      overflow-y: auto;
      list-style: none;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      box-shadow: 0 12px 32px rgb(0 0 0 / 18%);
    }
    li {
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-height: 44px;
      box-sizing: border-box;
      padding: 0.4rem 0.75rem;
      border-radius: 8px;
      cursor: pointer;
    }
    li {
      position: relative;
      padding-right: 2.5rem;
    }
    li.active {
      background: #eceef2;
    }
    /* The chosen customer stands out: tinted, in the accent colour, bold and ticked. */
    li[aria-selected='true'] {
      background: #e8eefc;
      color: var(--accent);
    }
    li[aria-selected='true'].active {
      background: #d9e3fb;
    }
    li[aria-selected='true'] .name {
      font-weight: 600;
    }
    .check {
      position: absolute;
      top: 50%;
      right: 0.75rem;
      color: var(--accent);
      transform: translateY(-50%);
    }
    small {
      color: var(--text-muted);
      font-size: 0.85em;
    }
    .none {
      color: var(--text-muted);
      cursor: default;
    }
  `,
})
export class CustomerPicker {
  readonly inputId = input.required<string>();
  /** Everyone who can be chosen, in the order they are listed. */
  readonly customers = input.required<readonly CustomerChoice[]>();
  /** The chosen customer's id, or empty for none. */
  readonly value = model('');
  /** Shown in the empty field, such as «Sin cliente». */
  readonly noneText = input.required<string>();

  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly phoneText = phoneText;
  protected readonly listId = computed(() => `${this.inputId()}-list`);

  /** What is typed while searching; when not searching, the field shows the chosen customer. */
  protected readonly text = signal('');
  protected readonly typing = signal(false);
  /** Whether the field is shown to search, instead of the chosen customer's card. */
  protected readonly editing = signal(false);
  protected readonly open = signal(false);
  protected readonly active = signal(-1);
  protected readonly place = signal<Place | undefined>(undefined);

  constructor() {
    // While the list is open it follows the field when the page scrolls or the window changes.
    effect((onCleanup) => {
      if (!this.open()) return;
      const update = () =>
        this.place.set(
          placeList(this.host.getBoundingClientRect(), window.innerWidth, window.innerHeight),
        );
      update();
      window.addEventListener('scroll', update, true);
      window.addEventListener('resize', update);
      onCleanup(() => {
        window.removeEventListener('scroll', update, true);
        window.removeEventListener('resize', update);
      });
    });
  }

  protected readonly selected = computed(() => this.customers().find((c) => c.id === this.value()));
  protected readonly shown = computed(() => {
    const c = this.selected();
    return c ? `${c.name}${c.phone ? ` · ${phoneText(c.phone)}` : ''}` : '';
  });
  protected readonly card = computed(() => (this.editing() ? undefined : this.selected()));
  /** Before typing, the chosen customer comes first, so it is always in sight. */
  protected readonly matches = computed(() => {
    const chosen = this.typing() ? undefined : this.selected();
    const found = this.customers().filter(
      (c) => c !== chosen && customerMatches(c, this.typing() ? this.text() : ''),
    );
    return (chosen ? [chosen, ...found] : found).slice(0, MAX_MATCHES);
  });

  protected optionId(index: number): string {
    return `${this.inputId()}-option-${index}`;
  }

  protected type(text: string): void {
    this.text.set(text);
    this.typing.set(true);
    this.open.set(true);
    this.active.set(text.trim() && this.matches().length ? 0 : -1);
  }

  protected openList(): void {
    if (!this.open()) {
      this.open.set(true);
      this.active.set(-1);
    }
  }

  protected key(event: KeyboardEvent): void {
    const count = this.matches().length;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        if (!this.open()) {
          this.openList();
          return;
        }
        if (!count) return;
        const step = event.key === 'ArrowDown' ? 1 : -1;
        this.active.set((this.active() + step + count) % count);
        return;
      }
      case 'Enter': {
        const match = this.matches()[this.active()];
        if (this.open() && match) {
          event.preventDefault();
          this.pick(match);
        }
        return;
      }
      case 'Escape':
        if (this.open()) {
          event.preventDefault();
          this.close();
        }
        return;
    }
  }

  /** Chosen, the field turns into their card, which keeps the focus. */
  protected pick(customer: CustomerChoice): void {
    this.value.set(customer.id);
    this.close();
    this.editing.set(false);
    this.focus();
  }

  /** The card turns back into the field, with the list open, to search another customer. */
  protected edit(): void {
    this.editing.set(true);
    this.openList();
    this.focus();
  }

  protected clear(): void {
    this.value.set('');
    this.close();
    this.focus();
  }

  /** Leaving the field keeps the chosen customer; erasing all the text chooses none. */
  protected leave(): void {
    if (this.typing() && !this.text().trim()) this.value.set('');
    this.close();
    this.editing.set(false);
  }

  /** Focuses the field or the card, whichever is shown once the screen is updated. */
  private focus(): void {
    afterNextRender(() => document.getElementById(this.inputId())?.focus(), {
      injector: this.injector,
    });
  }

  private close(): void {
    this.open.set(false);
    this.typing.set(false);
    this.text.set('');
    this.active.set(-1);
  }
}
