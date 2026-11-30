import { Round } from '../models/game.model';
import { Player } from '../models/player.model';
import {
  computeTotals,
  getLoserIds,
  getRoundPoints,
  getWinnerIds,
  isGameOver,
  isRoundDoubled,
} from './scoring';

const round = (endedBy: string, scores: Record<string, number>, number = 1): Round => ({
  number,
  endedBy,
  scores,
});

describe('scoring', () => {
  describe('doublement automatique', () => {
    it('double les points du joueur qui termine si son score n’est pas le plus petit', () => {
      const r = round('p1', { p1: 10, p2: 5, p3: 20 });

      expect(isRoundDoubled(r)).toBe(true);
      expect(getRoundPoints(r)).toEqual({ p1: 20, p2: 5, p3: 20 });
    });

    it('ne double pas si le joueur qui termine a le plus petit score', () => {
      const r = round('p1', { p1: 5, p2: 10 });

      expect(getRoundPoints(r)).toEqual({ p1: 5, p2: 10 });
    });

    it('double aussi en cas d’égalité avec le plus petit score', () => {
      const r = round('p1', { p1: 5, p2: 5, p3: 12 });

      expect(isRoundDoubled(r)).toBe(true);
      expect(getRoundPoints(r)).toEqual({ p1: 10, p2: 5, p3: 12 });
    });

    it('double aussi un score négatif', () => {
      const r = round('p1', { p1: 3, p2: -4 });

      expect(getRoundPoints(r)).toEqual({ p1: 6, p2: -4 });
    });

    it('ne double que les points positifs quand le total positif est renseigné', () => {
      const r: Round = { number: 1, endedBy: 'p1', scores: { p1: 8, p2: -2 }, endedByPositive: 10 };

      expect(isRoundDoubled(r)).toBe(true);
      expect(getRoundPoints(r)).toEqual({ p1: 20, p2: -2 });
    });

    it('garde le doublement historique quand le total positif n’est pas stocké', () => {
      const r = round('p1', { p1: 8, p2: -2 });

      expect(getRoundPoints(r)).toEqual({ p1: 16, p2: -2 });
    });
  });

  describe('totaux et fin de partie', () => {
    const players: Player[] = [
      { id: 'p1', name: 'Léa' },
      { id: 'p2', name: 'Tom' },
    ];

    it('cumule les points doublés de chaque manche', () => {
      const rounds = [round('p1', { p1: 10, p2: 0 }, 1), round('p2', { p1: 30, p2: 4 }, 2)];

      expect(computeTotals(players, rounds)).toEqual({ p1: 50, p2: 4 });
    });

    it('détecte la fin de partie à partir de 100 points inclus', () => {
      expect(isGameOver({ p1: 99, p2: 40 })).toBe(false);
      expect(isGameOver({ p1: 100, p2: 40 })).toBe(true);
    });
  });

  describe('vainqueur et perdant', () => {
    it('désigne le total le plus bas comme vainqueur', () => {
      expect(getWinnerIds({ p1: 120, p2: 85, p3: 99 })).toEqual(['p2']);
    });

    it('retourne tous les co-vainqueurs en cas d’égalité', () => {
      expect(getWinnerIds({ p1: 80, p2: 80, p3: 101 })).toEqual(['p1', 'p2']);
    });

    it('désigne le total le plus haut comme perdant', () => {
      expect(getLoserIds({ p1: 120, p2: 85, p3: 99 })).toEqual(['p1']);
    });

    it('ne désigne aucun perdant quand tous les totaux sont égaux', () => {
      expect(getLoserIds({ p1: 100, p2: 100 })).toEqual([]);
    });
  });
});
