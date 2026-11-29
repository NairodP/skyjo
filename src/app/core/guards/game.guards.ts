import { inject } from '@angular/core';
import { CanDeactivateFn, CanMatchFn, Router, UrlTree } from '@angular/router';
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

// Retour à l'accueil depuis la saisie ou le classement : la partie est effacée après confirmation.
// Les autres pages (règles, crédits, joueurs) restent accessibles sans rien effacer.
export const canLeaveGame: CanDeactivateFn<unknown> = async (
  _component,
  _route,
  _current,
  next,
) => {
  if (next?.url !== '/') {
    return true;
  }
  const state = inject(GameStateService);
  if (state.status() === 'setup') {
    return true;
  }
  const confirmed = await inject(LeaveGameConfirmService).ask();
  if (confirmed) {
    state.reset();
  }
  return confirmed;
};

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
