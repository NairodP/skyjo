import { GAME_RULES, ScoreByPlayer } from '../models/game.model';

export type PlayerNameIssueCode = 'too-few' | 'too-many' | 'empty' | 'duplicate';

export interface PlayerNameIssue {
  readonly code: PlayerNameIssueCode;
  readonly index?: number;
}

export type RoundIssueCode = 'missing-ender' | 'invalid-score';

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

export function validateRound(
  playerIds: readonly string[],
  endedBy: string,
  scores: ScoreByPlayer,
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
  return issues;
}
