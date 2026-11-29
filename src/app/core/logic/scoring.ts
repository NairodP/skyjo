import { GAME_RULES, Round, ScoreByPlayer } from '../models/game.model';
import { Player } from '../models/player.model';

export type Totals = Readonly<Record<string, number>>;

// Doublement si un autre joueur a un score inférieur ou égal à celui du joueur qui termine :
// pour éviter le doublement, il faut avoir strictement le plus petit score.
export function isRoundDoubled(round: Round): boolean {
  const endersScore = round.scores[round.endedBy];
  return Object.entries(round.scores).some(
    ([playerId, points]) => playerId !== round.endedBy && points <= endersScore,
  );
}

export function getRoundPoints(round: Round): ScoreByPlayer {
  const factor = isRoundDoubled(round) ? 2 : 1;
  return Object.fromEntries(
    Object.entries(round.scores).map(([playerId, points]) => [
      playerId,
      playerId === round.endedBy ? points * factor : points,
    ]),
  );
}

export function computeTotals(players: readonly Player[], rounds: readonly Round[]): Totals {
  const totals: Record<string, number> = Object.fromEntries(
    players.map((player) => [player.id, 0]),
  );
  for (const round of rounds) {
    for (const [playerId, points] of Object.entries(getRoundPoints(round))) {
      totals[playerId] = (totals[playerId] ?? 0) + points;
    }
  }
  return totals;
}

export function isGameOver(totals: Totals): boolean {
  return Object.values(totals).some((total) => total >= GAME_RULES.endThreshold);
}

export function getWinnerIds(totals: Totals): string[] {
  const values = Object.values(totals);
  if (values.length === 0) {
    return [];
  }
  return playerIdsWithTotal(totals, Math.min(...values));
}

// Totaux tous identiques : personne ne perd.
export function getLoserIds(totals: Totals): string[] {
  const values = Object.values(totals);
  if (values.length === 0) {
    return [];
  }
  const highest = Math.max(...values);
  if (highest === Math.min(...values)) {
    return [];
  }
  return playerIdsWithTotal(totals, highest);
}

function playerIdsWithTotal(totals: Totals, target: number): string[] {
  return Object.keys(totals).filter((playerId) => totals[playerId] === target);
}
