import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IconButton } from '../ui/icon-button';
import { Section, SECTIONS } from '../users/permissions';
import type { HelpAudience } from './help-content';

/** How each part of the app that has its own help is called. */
const NAMES: Record<HelpAudience, string> = {
  ...(Object.fromEntries(Object.entries(SECTIONS).map(([s, { name }]) => [s, name])) as Record<
    Section,
    string
  >),
  users: 'Usuarios',
};

/** The part of the app a path belongs to, such as `orders` for /orders/12/edit. */
export function helpAudience(url: string): HelpAudience | undefined {
  const first = url.split(/[/?#]/)[1];
  return first && Object.hasOwn(NAMES, first) ? (first as HelpAudience) : undefined;
}

/** How the help calls a part of the app, such as «Pedidos». */
export function helpName(audience: HelpAudience): string {
  return NAMES[audience];
}

/**
 * The «?» next to the title of a page: it opens the help with only what belongs to the section of
 * that page. It finds the section in the page's address, so it needs nothing but to be there.
 */
@Component({
  selector: 'app-help-link',
  imports: [IconButton, RouterLink],
  template: `
    @if (audience; as a) {
      <a
        appIconButton
        icon="help"
        [tooltip]="'Ayuda de ' + name(a)"
        routerLink="/help"
        [queryParams]="{ section: a }"
      ></a>
    }
  `,
})
export class HelpLink {
  protected readonly audience = helpAudience(inject(Router).url);
  protected readonly name = helpName;
}
