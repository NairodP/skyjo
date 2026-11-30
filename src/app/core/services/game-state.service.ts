import { computed, inject, Injectable, signal } from '@angular/core';
import { GameState, GameStatus, Round, ScoreByPlayer } from '../models/game.model';
import { computeTotals, getLoserIds, getWinnerIds, isDoubled, isGameOver } from '../logic/scoring';
import {
  normalizePlayerName,
  playerNameKey,
  PlayerNameIssue,
  RoundIssue,
  validatePlayerNames,
  validateRound,
} from '../logic/validation';
import { StorageService } from './storage.service';

const EMPTY_GAME: GameState = { players: [], rounds: [] };

@Injectable({ providedIn: 'root' })
export class GameStateService {
  private readonly storage = inject(StorageService);
  private readonly state = signal<GameState>(this.storage.load() ?? EMPTY_GAME);

  readonly players = computed(() => this.state().players);
  readonly rounds = computed(() => this.state().rounds);
  readonly lastRound = computed<Round | null>(() => this.rounds().at(-1) ?? null);
  readonly totals = computed(() => computeTotals(this.players(), this.rounds()));
  readonly status = computed<GameStatus>(() => {
    if (this.players().length === 0) {
      return 'setup';
    }
    return isGameOver(this.totals()) ? 'finished' : 'playing';
  });
  readonly winnerIds = computed(() =>
    this.status() === 'finished' ? getWinnerIds(this.totals()) : [],
  );
  readonly loserIds = computed(() =>
    this.status() === 'finished' ? getLoserIds(this.totals()) : [],
  );

  // Retourne les problèmes détectés ; une liste vide signifie que la partie a démarré.
  startGame(names: readonly string[]): PlayerNameIssue[] {
    const issues = validatePlayerNames(names);
    if (issues.length > 0) {
      return issues;
    }
    const players = names.map((name, index) => ({
      id: `p${index + 1}`,
      name: normalizePlayerName(name),
    }));
    this.commit({ players, rounds: [] });
    return [];
  }

  // Renommage en cours de partie : le nom doit être non vide et unique parmi les autres joueurs.
  renamePlayer(playerId: string, name: string): PlayerNameIssue[] {
    const normalized = normalizePlayerName(name);
    const key = playerNameKey(normalized);
    if (key === '') {
      return [{ code: 'empty' }];
    }
    const taken = this.players().some(
      (player) => player.id !== playerId && playerNameKey(player.name) === key,
    );
    if (taken) {
      return [{ code: 'duplicate' }];
    }
    const players = this.players().map((player) =>
      player.id === playerId ? { ...player, name: normalized } : player,
    );
    this.commit({ players, rounds: this.rounds() });
    return [];
  }

  addRound(endedBy: string, scores: ScoreByPlayer, endedByPositive?: number): RoundIssue[] {
    if (this.status() !== 'playing') {
      throw new Error('Aucune partie en cours : impossible d’ajouter une manche.');
    }
    const issues = validateRound(this.playerIds(), endedBy, scores, endedByPositive);
    if (issues.length > 0) {
      return issues;
    }
    const round = this.toRound(this.rounds().length + 1, endedBy, scores, endedByPositive);
    this.commit({ players: this.players(), rounds: [...this.rounds(), round] });
    return [];
  }

  // Remplace la dernière manche ; le statut est recalculé, donc une correction peut relancer la partie.
  updateLastRound(endedBy: string, scores: ScoreByPlayer, endedByPositive?: number): RoundIssue[] {
    const last = this.lastRound();
    if (!last) {
      throw new Error('Aucune manche à corriger.');
    }
    const issues = validateRound(this.playerIds(), endedBy, scores, endedByPositive);
    if (issues.length > 0) {
      return issues;
    }
    const corrected = this.toRound(last.number, endedBy, scores, endedByPositive);
    this.commit({
      players: this.players(),
      rounds: [...this.rounds().slice(0, -1), corrected],
    });
    return [];
  }

  // Rejouer avec les mêmes joueurs : les manches sont effacées, les noms conservés.
  restart(): void {
    this.commit({ players: this.players(), rounds: [] });
  }

  reset(): void {
    this.state.set(EMPTY_GAME);
    this.storage.clear();
  }

  private commit(next: GameState): void {
    this.state.set(next);
    this.storage.save(next);
  }

  private playerIds(): string[] {
    return this.players().map((player) => player.id);
  }

  private toScoreMap(scores: ScoreByPlayer): ScoreByPlayer {
    return Object.fromEntries(this.playerIds().map((playerId) => [playerId, scores[playerId]]));
  }

  // Le total positif n'est conservé que si la manche est doublée.
  private toRound(
    number: number,
    endedBy: string,
    scores: ScoreByPlayer,
    endedByPositive: number | undefined,
  ): Round {
    const roundScores = this.toScoreMap(scores);
    const round: Round = { number, endedBy, scores: roundScores };
    if (endedByPositive !== undefined && isDoubled(endedBy, roundScores)) {
      return { ...round, endedByPositive };
    }
    return round;
  }
}
