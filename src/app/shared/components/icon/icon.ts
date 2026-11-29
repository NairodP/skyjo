import { Component, computed, input } from '@angular/core';

export type IconName =
  | 'plus'
  | 'trash'
  | 'check'
  | 'list'
  | 'undo'
  | 'home'
  | 'trophy'
  | 'play'
  | 'pause'
  | 'scroll'
  | 'cards'
  | 'users'
  | 'flag'
  | 'info'
  | 'crown'
  | 'replay'
  | 'close'
  | 'frown'
  | 'pencil';

// Tracés 24×24, trait de 2 px, dessinés pour ce projet.
const PATHS: Record<IconName, string> = {
  plus: 'M12 5v14M5 12h14',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
  check: 'M5 13l4 4L19 7',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  home: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3',
  play: 'M7 4l13 8-13 8z',
  pause: 'M8 5v14M16 5v14',
  scroll:
    'M8 3h10a1 1 0 0 1 1 1v12a3 3 0 0 1-3 3H6M8 3a2 2 0 0 0-2 2v1h2M6 19a2 2 0 0 1-2-2v-1h2M8 8h6M8 12h6',
  cards: 'M9 3h11v13H9zM4 8h11v13H4z',
  users:
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  flag: 'M5 21V4M5 4h12l-2 4 2 4H5',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
  crown: 'M3 8l4 4 5-7 5 7 4-4-2 11H5L3 8z',
  replay: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
  close: 'M6 6l12 12M18 6L6 18',
  frown: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM16 16s-1.5-2-4-2-4 2-4 2M9 9h.01M15 9h.01',
  pencil: 'M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4',
};

// Icône purement décorative : le sens est toujours porté par le texte voisin.
@Component({
  selector: 'app-icon',
  template: `
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path [attr.d]="path()" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
      width: var(--icon-size, 1.25rem);
      height: var(--icon-size, 1.25rem);
    }

    svg {
      width: 100%;
      height: 100%;
    }
  `,
})
export class Icon {
  readonly name = input.required<IconName>();

  protected readonly path = computed(() => PATHS[this.name()]);
}
