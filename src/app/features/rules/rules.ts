import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../shared/components/icon/icon';

// Composition du jeu de base : –2 (×5), –1 (×10), 0 (×15), puis 1 à 12 (×10 chacun).
const DECK: readonly { value: number; count: number }[] = [
  { value: -2, count: 5 },
  { value: -1, count: 10 },
  { value: 0, count: 15 },
  ...Array.from({ length: 12 }, (_, index) => ({ value: index + 1, count: 10 })),
];

// Cartes spéciales ajoutées par l'extension.
const EXTENSION: readonly { value: string; count: number; effect: string }[] = [
  {
    value: '13',
    count: 10,
    effect:
      "Valent 13 points. Dès qu'une carte 13 est retournée face visible dans votre grille, vous pouvez regarder secrètement une de vos cartes encore face cachée.",
  },
  { value: '-4', count: 1, effect: 'Retire 4 points au total.' },
  {
    value: 'Étoile',
    count: 3,
    effect:
      "Servent de joker pour remplacer n'importe quelle valeur et compléter une colonne à défausser. Si une carte Étoile reste dans votre grille à la fin de la manche, elle vaut +20 points.",
  },
];

@Component({
  selector: 'app-rules',
  imports: [RouterLink, Icon],
  templateUrl: './rules.html',
  styleUrl: './rules.scss',
})
export class Rules {
  protected readonly deck = DECK;
  protected readonly deckTotal = DECK.reduce((sum, entry) => sum + entry.count, 0);
  protected readonly extension = EXTENSION;
  protected readonly extensionTotal = EXTENSION.reduce((sum, entry) => sum + entry.count, 0);
}
