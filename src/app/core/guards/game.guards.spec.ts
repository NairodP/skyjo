import { TestBed } from '@angular/core/testing';
import {
  CanMatchFn,
  PartialMatchRouteSnapshot,
  provideRouter,
  Route,
  Router,
  UrlSegment,
  UrlTree,
} from '@angular/router';
import { GameStateService } from '../services/game-state.service';
import { canMatchGame, canMatchRanking } from './game.guards';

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
    state.addRound('p1', { p1: 100, p2: 0 });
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
});
