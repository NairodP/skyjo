import { TestBed } from '@angular/core/testing';
import { GameStateService } from './game-state.service';

const STORAGE_KEY = 'skyjo.game.v1';

describe('GameStateService', () => {
  let service: GameStateService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(GameStateService);
  });

  function startWithTwoPlayers(): void {
    expect(service.startGame(['Léa', ' Tom '])).toEqual([]);
  }

  it('démarre une partie avec des noms normalisés et des identifiants', () => {
    startWithTwoPlayers();

    expect(service.status()).toBe('playing');
    expect(service.players()).toEqual([
      { id: 'p1', name: 'Léa' },
      { id: 'p2', name: 'Tom' },
    ]);
  });

  it('ne démarre pas une partie avec un nom en double', () => {
    expect(service.startGame(['Léa', 'léa'])).toEqual([{ code: 'duplicate', index: 1 }]);
    expect(service.status()).toBe('setup');
  });

  it('enregistre une manche avec doublement des seuls points positifs et calcule les totaux', () => {
    startWithTwoPlayers();

    expect(service.addRound('p1', { p1: 8, p2: 4 }, 10)).toEqual([]);

    expect(service.rounds().length).toBe(1);
    expect(service.rounds()[0].endedByPositive).toBe(10);
    expect(service.totals()).toEqual({ p1: 20, p2: 4 });
  });

  it('exige un total de points positifs cohérent quand la manche est doublée', () => {
    startWithTwoPlayers();

    expect(service.addRound('p1', { p1: 8, p2: 4 })).toEqual([
      { code: 'invalid-positive-total', playerId: 'p1' },
    ]);
    expect(service.addRound('p1', { p1: 8, p2: 4 }, 7)).toEqual([
      { code: 'invalid-positive-total', playerId: 'p1' },
    ]);
    expect(service.rounds()).toEqual([]);
  });

  it('ne stocke pas de total positif pour une manche non doublée', () => {
    startWithTwoPlayers();

    service.addRound('p2', { p1: 10, p2: 4 }, 12);

    expect(service.rounds()[0]).not.toHaveProperty('endedByPositive');
  });

  it('termine la partie dès qu’un total atteint 100 et désigne vainqueur et perdant', () => {
    startWithTwoPlayers();
    service.addRound('p2', { p1: 60, p2: 0 });
    service.addRound('p2', { p1: 45, p2: 5 });

    expect(service.status()).toBe('finished');
    expect(service.winnerIds()).toEqual(['p2']);
    expect(service.loserIds()).toEqual(['p1']);
  });

  it('refuse d’ajouter une manche quand la partie est terminée', () => {
    startWithTwoPlayers();
    service.addRound('p2', { p1: 100, p2: 0 });

    expect(() => service.addRound('p2', { p1: 0, p2: 0 })).toThrowError(/Aucune partie en cours/);
  });

  it('corrige la dernière manche et relance la partie si la correction repasse sous 100', () => {
    startWithTwoPlayers();
    service.addRound('p2', { p1: 100, p2: 0 });
    expect(service.status()).toBe('finished');

    expect(service.updateLastRound('p2', { p1: 10, p2: 0 })).toEqual([]);

    expect(service.status()).toBe('playing');
    expect(service.lastRound()?.number).toBe(1);
    expect(service.totals()).toEqual({ p1: 10, p2: 0 });
  });

  it('refuse de corriger une manche quand aucune manche n’a été saisie', () => {
    startWithTwoPlayers();

    expect(() => service.updateLastRound('p1', { p1: 0, p2: 0 })).toThrowError(
      /Aucune manche à corriger/,
    );
  });

  it('rejouer conserve les joueurs et efface les manches', () => {
    startWithTwoPlayers();
    service.addRound('p1', { p1: 10, p2: 0 });

    service.restart();

    expect(service.players().map((player) => player.name)).toEqual(['Léa', 'Tom']);
    expect(service.rounds()).toEqual([]);
    expect(service.status()).toBe('playing');
  });

  it('restaure la partie depuis le stockage après rechargement', () => {
    startWithTwoPlayers();
    service.addRound('p2', { p1: 3, p2: 7 }, 7);

    TestBed.resetTestingModule();
    const reloaded = TestBed.inject(GameStateService);

    expect(reloaded.rounds().length).toBe(1);
    expect(reloaded.totals()).toEqual({ p1: 3, p2: 14 });
  });

  it('retour à l’accueil efface la partie et le stockage', () => {
    startWithTwoPlayers();

    service.reset();

    expect(service.status()).toBe('setup');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('refuse un renommage avec un nom vide', () => {
    startWithTwoPlayers();

    expect(service.renamePlayer('p1', '   ')).toEqual([{ code: 'empty' }]);
    expect(service.players()[0].name).toBe('Léa');
  });

  it('refuse un nom déjà pris par un autre joueur, sans tenir compte de la casse', () => {
    startWithTwoPlayers();

    expect(service.renamePlayer('p1', 'TOM')).toEqual([{ code: 'duplicate' }]);
    expect(service.players()[0].name).toBe('Léa');
  });

  it('renomme un joueur en gardant les manches et persiste le nouveau nom', () => {
    startWithTwoPlayers();
    service.addRound('p2', { p1: 3, p2: 7 }, 7);

    expect(service.renamePlayer('p1', ' Zoé ')).toEqual([]);

    expect(service.rounds().length).toBe(1);
    expect(service.totals()).toEqual({ p1: 3, p2: 14 });
    TestBed.resetTestingModule();
    expect(TestBed.inject(GameStateService).players()[0].name).toBe('Zoé');
  });
});
