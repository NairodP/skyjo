import { normalizePlayerName, validatePlayerNames, validateRound } from './validation';

describe('validation', () => {
  describe('noms des joueurs', () => {
    it('refuse moins de 2 joueurs et plus de 8 joueurs', () => {
      expect(validatePlayerNames(['Léa'])).toEqual([{ code: 'too-few' }]);
      expect(validatePlayerNames(Array.from({ length: 9 }, (_, i) => `J${i}`))).toEqual([
        { code: 'too-many' },
      ]);
    });

    it('refuse un nom vide après nettoyage des espaces', () => {
      expect(validatePlayerNames(['Léa', '   '])).toEqual([{ code: 'empty', index: 1 }]);
    });

    it('détecte les doublons sans tenir compte de la casse ni des espaces superflus', () => {
      expect(validatePlayerNames(['Léa', '  léa  '])).toEqual([{ code: 'duplicate', index: 1 }]);
    });

    it('accepte une liste valide', () => {
      expect(validatePlayerNames(['Léa', 'Tom'])).toEqual([]);
    });

    it('normalise les espaces du nom', () => {
      expect(normalizePlayerName('  Marie   Claire ')).toBe('Marie Claire');
    });
  });

  describe('saisie d’une manche', () => {
    it('exige un joueur qui termine la manche connu', () => {
      expect(validateRound(['p1', 'p2'], '', { p1: 0, p2: 0 })).toEqual([
        { code: 'missing-ender' },
      ]);
    });

    it('refuse les scores hors plage ou non entiers', () => {
      expect(validateRound(['p1', 'p2'], 'p1', { p1: 101, p2: 1.5 })).toEqual([
        { code: 'invalid-score', playerId: 'p1' },
        { code: 'invalid-score', playerId: 'p2' },
      ]);
    });

    it('accepte les bornes −50 et 100', () => {
      expect(validateRound(['p1', 'p2'], 'p2', { p1: -50, p2: 100 }, 100)).toEqual([]);
    });

    it('exige un total positif pour une manche doublée', () => {
      expect(validateRound(['p1', 'p2'], 'p1', { p1: 8, p2: 4 })).toEqual([
        { code: 'invalid-positive-total', playerId: 'p1' },
      ]);
    });

    it('refuse un total positif inférieur au score du joueur qui termine ou non entier', () => {
      expect(validateRound(['p1', 'p2'], 'p1', { p1: 8, p2: 4 }, 7)).toEqual([
        { code: 'invalid-positive-total', playerId: 'p1' },
      ]);
      expect(validateRound(['p1', 'p2'], 'p1', { p1: 8, p2: 4 }, 8.5)).toEqual([
        { code: 'invalid-positive-total', playerId: 'p1' },
      ]);
    });

    it('accepte un total positif égal au score quand il n’y a aucun négatif', () => {
      expect(validateRound(['p1', 'p2'], 'p1', { p1: 8, p2: 4 }, 8)).toEqual([]);
    });

    it('ne demande pas de total positif quand la manche n’est pas doublée', () => {
      expect(validateRound(['p1', 'p2'], 'p1', { p1: 4, p2: 8 })).toEqual([]);
    });
  });
});
