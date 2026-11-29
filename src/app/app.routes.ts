import { Routes } from '@angular/router';
import {
  canLeaveGame,
  canLeavePlayers,
  canMatchGame,
  canMatchRanking,
} from './core/guards/game.guards';

export const routes: Routes = [
  {
    path: '',
    title: 'Compteur Skyjo',
    loadComponent: () => import('./features/welcome/welcome').then((m) => m.Welcome),
  },
  {
    path: 'regles',
    title: 'Règles · Compteur Skyjo',
    loadComponent: () => import('./features/rules/rules').then((m) => m.Rules),
  },
  {
    path: 'credits',
    title: 'Crédits · Compteur Skyjo',
    loadComponent: () => import('./features/credits/credits').then((m) => m.Credits),
  },
  {
    path: 'joueurs',
    title: 'Joueurs · Compteur Skyjo',
    canDeactivate: [canLeavePlayers],
    loadComponent: () => import('./features/players/players').then((m) => m.Players),
  },
  {
    path: 'partie',
    title: 'Partie · Compteur Skyjo',
    canMatch: [canMatchGame],
    canDeactivate: [canLeaveGame],
    loadComponent: () => import('./features/game/game').then((m) => m.Game),
  },
  {
    path: 'classement',
    title: 'Classement · Compteur Skyjo',
    canMatch: [canMatchRanking],
    canDeactivate: [canLeaveGame],
    loadComponent: () => import('./features/ranking/ranking').then((m) => m.Ranking),
  },
  { path: '**', redirectTo: '' },
];
