import { Injectable } from '@angular/core';
import { GameState } from '../models/game.model';
import { isValidScore } from '../logic/validation';

const STORAGE_KEY = 'skyjo.game.v1';

type UnknownRecord = Record<string, unknown>;

@Injectable({ providedIn: 'root' })
export class StorageService {
  load(): GameState | null {
    try {
      const raw = this.storage()?.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed: unknown = JSON.parse(raw);
      return isGameState(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  save(state: GameState): void {
    try {
      this.storage()?.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Stockage désactivé ou plein : la partie reste utilisable en mémoire.
    }
  }

  clear(): void {
    try {
      this.storage()?.removeItem(STORAGE_KEY);
    } catch {
      // Stockage indisponible : rien à effacer.
    }
  }

  // Accéder à localStorage peut lever une erreur selon les paramètres du navigateur.
  private storage(): Storage | null {
    try {
      return globalThis.localStorage ?? null;
    } catch {
      return null;
    }
  }
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isGameState(value: unknown): value is GameState {
  if (!isRecord(value) || !Array.isArray(value['players']) || !Array.isArray(value['rounds'])) {
    return false;
  }
  return value['players'].every(isPlayerLike) && value['rounds'].every(isRoundLike);
}

function isPlayerLike(value: unknown): boolean {
  return isRecord(value) && typeof value['id'] === 'string' && typeof value['name'] === 'string';
}

function isRoundLike(value: unknown): boolean {
  return (
    isRecord(value) &&
    Number.isInteger(value['number']) &&
    typeof value['endedBy'] === 'string' &&
    isRecord(value['scores']) &&
    Object.values(value['scores']).every(isValidScore)
  );
}
