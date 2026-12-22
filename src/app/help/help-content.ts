import { IconName } from '../icon';
import { Section } from '../users/permissions';
import content from './help-content.json';

/** Who may see an entry: those who may see that section; `users`, only administrators. */
export type HelpAudience = Section | 'users';

/** The colours of the app's labels: the plain one, and the four others. */
export type BadgeLook = 'warning' | 'info' | 'success' | 'danger' | 'neutral';

export interface HelpEntry {
  /** As it is called in the app. */
  title: string;
  /** What it means or does, in a sentence or two. */
  text: string;
  /** Without it, for everyone. */
  audience?: HelpAudience;
  /** Only for who may change things in that section, since its button needs it. */
  needsEdit?: boolean;
}

export interface IconEntry extends HelpEntry {
  icon: IconName;
}

/** A label as the app shows it: its text, or only its icon, in its colour. */
export interface StateEntry extends HelpEntry {
  look: BadgeLook;
  icon?: IconName;
}

export interface SectionEntry extends HelpEntry {
  icon: IconName;
  /** The colour of its tile in the menu. */
  color: string;
}

/**
 * The texts themselves are data, in help-content.json, so that adding one is adding an entry there;
 * the tests check that each one names an icon, a label colour and a section that exist.
 */
const CONTENT = content as unknown as {
  icons: IconEntry[];
  states: StateEntry[];
  sections: SectionEntry[];
  words: HelpEntry[];
};

/** The buttons with an icon, which say what they do when the pointer rests on them. */
export const ICONS: readonly IconEntry[] = CONTENT.icons;

/** The labels that say how something is going. */
export const STATES: readonly StateEntry[] = CONTENT.states;

/** The sections of the menu, in its order. */
export const SECTIONS_HELP: readonly SectionEntry[] = CONTENT.sections;

/** The words of the app that may not be obvious. */
export const WORDS: readonly HelpEntry[] = CONTENT.words;
