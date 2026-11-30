import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanMatchFn,
  PartialMatchRouteSnapshot,
  provideRouter,
  Route,
  Router,
  RouterStateSnapshot,
  UrlSegment,
  UrlTree,
} from '@angular/router';
import { GameStateService } from '../services/game-state.service';
import { LeaveGameConfirmService } from '../services/leave-game-confirm.service';
import { canLeaveGame, canLeavePlayers, canMatchGame, canMatchRanking } from './game.guards';

describe('game guards', () => {
  const route = {} as Route;
  const segments: UrlSegment[] = [];
  const snapshot = {} as PartialMatchRouteSnapshot;
  let state: GameStateService;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    state = TestBed.inject(GameStateService);
    router = TestBed.inject(Router);
  });

  function run(guard: CanMatchFn): boolean | string {
    const result = TestBed.runInInjectionContext(() => guard(route, segments, snapshot));
    return result instanceof UrlTree ? router.serializeUrl(result) : (result as boolean);
  }

  function finishGame(): void {
    state.startGame(['Léa', 'Tom']);
    state.addRound('p1', { p1: 100, p2: 0 }, 100);
  }

  it('bloque la saisie et le classement sans partie', () => {
    expect(run(canMatchGame)).toBe('/');
    expect(run(canMatchRanking)).toBe('/');
  });

  it('autorise la saisie pendant une partie et renvoie vers /partie depuis le classement', () => {
    state.startGame(['Léa', 'Tom']);

    expect(run(canMatchGame)).toBe(true);
    expect(run(canMatchRanking)).toBe('/partie');
  });

  it('renvoie vers le classement une partie terminée et autorise le classement', () => {
    finishGame();

    expect(run(canMatchGame)).toBe('/classement');
    expect(run(canMatchRanking)).toBe(true);
  });

  describe('sortie de la saisie et du classement', () => {
    async function leave(url: string, guard: typeof canLeaveGame = canLeaveGame): Promise<unknown> {
      return TestBed.runInInjectionContext(() =>
        guard(
          null,
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot,
          { url } as RouterStateSnapshot,
        ),
      );
    }

    it('laisse la partie en cours quand on quitte vers une autre page', async () => {
      state.startGame(['Léa', 'Tom']);

      expect(await leave('/regles')).toBe(true);
      expect(state.status()).toBe('playing');
    });

    it('garde la partie si l’on annule le retour à l’accueil', async () => {
      state.startGame(['Léa', 'Tom']);
      const pending = leave('/');
      const confirm = TestBed.inject(LeaveGameConfirmService);

      expect(confirm.open()).toBe(true);
      confirm.answer(false);

      expect(await pending).toBe(false);
      expect(state.status()).toBe('playing');
    });

    it('efface la partie après confirmation du retour à l’accueil', async () => {
      state.startGame(['Léa', 'Tom']);
      const pending = leave('/');

      TestBed.inject(LeaveGameConfirmService).answer(true);

      expect(await pending).toBe(true);
      expect(state.status()).toBe('setup');
    });

    it('efface la partie terminée après confirmation depuis le classement', async () => {
      finishGame();
      const pending = leave('/');
      const confirm = TestBed.inject(LeaveGameConfirmService);

      expect(confirm.open()).toBe(true);
      confirm.answer(true);

      expect(await pending).toBe(true);
      expect(state.status()).toBe('setup');
    });
  });

  describe('sortie de la page joueurs', () => {
    async function leavePlayers(url: string): Promise<unknown> {
      return TestBed.runInInjectionContext(() =>
        canLeavePlayers(
          null,
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot,
          { url } as RouterStateSnapshot,
        ),
      );
    }

    it('laisse la partie en cours sans confirmation', async () => {
      state.startGame(['Léa', 'Tom']);

      expect(await leavePlayers('/')).toBe(true);
      expect(state.status()).toBe('playing');
    });

    it('demande confirmation avant de revenir à l’accueil depuis une partie terminée', async () => {
      finishGame();
      const pending = leavePlayers('/');
      const confirm = TestBed.inject(LeaveGameConfirmService);

      expect(confirm.open()).toBe(true);
      expect(confirm.message()).toBe('Les joueurs enregistrés seront réinitialisés.');
      confirm.answer(true);

      expect(await pending).toBe(true);
      expect(state.status()).toBe('setup');
    });
  });
});
