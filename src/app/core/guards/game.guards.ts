import { inject } from '@angular/core';
import { CanDeactivateFn, CanMatchFn, Router, UrlTree } from '@angular/router';
import { GameStatus } from '../models/game.model';
import { GameStateService } from '../services/game-state.service';
import { LeaveGameConfirmService } from '../services/leave-game-confirm.service';

// Accès à la saisie des manches : uniquement pendant une partie en cours.
export const canMatchGame: CanMatchFn = (): boolean | UrlTree => {
  const state = inject(GameStateService);
  const router = inject(Router);
  switch (state.status()) {
    case 'playing':
      return true;
    case 'finished':
      return router.createUrlTree(['/classement']);
    default:
      return router.createUrlTree(['/']);
  }
};

// Retour à l'accueil : si la partie engagée est effacée après confirmation, l'accueil ne propose plus le classement.
function leaveToHomeGuard(
  message: string,
  statuses: readonly GameStatus[],
): CanDeactivateFn<unknown> {
  return async (_component, _route, _current, next) => {
    if (next?.url !== '/') {
      return true;
    }
    const state = inject(GameStateService);
    if (!statuses.includes(state.status())) {
      return true;
    }
    const confirmed = await inject(LeaveGameConfirmService).ask(message);
    if (confirmed) {
      state.reset();
    }
    return confirmed;
  };
}

// Saisie et classement : une partie en cours ou terminée est effacée en revenant à l'accueil.
export const canLeaveGame = leaveToHomeGuard(
  'La partie actuelle et toutes ses manches seront effacées.',
  ['playing', 'finished'],
);

// Joueurs : seule la modification d'une partie terminée efface des données ; en partie, les joueurs sont conservés.
export const canLeavePlayers = leaveToHomeGuard('Les joueurs enregistrés seront réinitialisés.', [
  'finished',
]);

// Accès au classement : uniquement une fois la partie terminée.
export const canMatchRanking: CanMatchFn = (): boolean | UrlTree => {
  const state = inject(GameStateService);
  const router = inject(Router);
  switch (state.status()) {
    case 'finished':
      return true;
    case 'playing':
      return router.createUrlTree(['/partie']);
    default:
      return router.createUrlTree(['/']);
  }
};
