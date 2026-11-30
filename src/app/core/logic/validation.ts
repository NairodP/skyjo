import { GAME_RULES, ScoreByPlayer } from '../models/game.model';
import { isDoubled } from './scoring';

export type PlayerNameIssueCode = 'too-few' | 'too-many' | 'empty' | 'duplicate';

export interface PlayerNameIssue {
  readonly code: PlayerNameIssueCode;
  readonly index?: number;
}

export type RoundIssueCode = 'missing-ender' | 'invalid-score' | 'invalid-positive-total';

export interface RoundIssue {
  readonly code: RoundIssueCode;
  readonly playerId?: string;
}

export function normalizePlayerName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

// Les noms sont comparés sans tenir compte de la casse : « Léa » et « léa » sont des doublons.
export function playerNameKey(name: string): string {
  return normalizePlayerName(name).toLocaleLowerCase('fr');
}

export function validatePlayerNames(names: readonly string[]): PlayerNameIssue[] {
  const issues: PlayerNameIssue[] = [];
  if (names.length < GAME_RULES.minPlayers) {
    issues.push({ code: 'too-few' });
  }
  if (names.length > GAME_RULES.maxPlayers) {
    issues.push({ code: 'too-many' });
  }

  const seen = new Set<string>();
  names.forEach((name, index) => {
    const key = playerNameKey(name);
    if (key === '') {
      issues.push({ code: 'empty', index });
      return;
    }
    if (seen.has(key)) {
      issues.push({ code: 'duplicate', index });
    }
    seen.add(key);
  });
  return issues;
}

export function isValidScore(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= GAME_RULES.minRoundScore &&
    value <= GAME_RULES.maxRoundScore
  );
}

// Le total positif ne peut pas être inférieur au score (les négatifs ne font que le baisser) ni à zéro.
export function isValidPositiveTotal(value: unknown, endersScore: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= Math.max(0, endersScore);
}

export function validateRound(
  playerIds: readonly string[],
  endedBy: string,
  scores: ScoreByPlayer,
  endedByPositive?: number,
): RoundIssue[] {
  const issues: RoundIssue[] = [];
  if (!playerIds.includes(endedBy)) {
    issues.push({ code: 'missing-ender' });
  }
  for (const playerId of playerIds) {
    if (!isValidScore(scores[playerId])) {
      issues.push({ code: 'invalid-score', playerId });
    }
  }
  if (
    issues.length === 0 &&
    isDoubled(endedBy, scores) &&
    !isValidPositiveTotal(endedByPositive, scores[endedBy])
  ) {
    issues.push({ code: 'invalid-positive-total', playerId: endedBy });
  }
  return issues;
}
