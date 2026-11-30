import { Player } from './player.model';

export type ScoreByPlayer = Readonly<Record<string, number>>;

// Scores saisis, avant doublement automatique.
export interface Round {
  readonly number: number;
  readonly endedBy: string;
  readonly scores: ScoreByPlayer;
  // Total des points positifs du joueur qui termine, renseigné seulement quand la manche est doublée.
  readonly endedByPositive?: number;
}

export interface GameState {
  readonly players: readonly Player[];
  readonly rounds: readonly Round[];
}

// Dérivé de GameState : 'setup' sans joueurs, 'finished' dès qu'un total atteint le seuil.
export type GameStatus = 'setup' | 'playing' | 'finished';

export const GAME_RULES = {
  minPlayers: 2,
  maxPlayers: 8,
  minRoundScore: -50,
  maxRoundScore: 100,
  endThreshold: 100,
} as const;

export const SCORE_OPTIONS: readonly number[] = Array.from(
  { length: GAME_RULES.maxRoundScore - GAME_RULES.minRoundScore + 1 },
  (_, index) => GAME_RULES.minRoundScore + index,
);
