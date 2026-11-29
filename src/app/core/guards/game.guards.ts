import { inject } from '@angular/core';
import { CanMatchFn, Router, UrlTree } from '@angular/router';
import { GameStateService } from '../services/game-state.service';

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
