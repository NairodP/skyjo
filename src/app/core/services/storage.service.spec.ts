import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';

const STORAGE_KEY = 'skyjo.game.v1';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(StorageService);
  });

  it('ignore une valeur stockée qui n’est pas du JSON valide', () => {
    localStorage.setItem(STORAGE_KEY, '{partie cassée');

    expect(service.load()).toBeNull();
  });

  it('ignore une valeur stockée de forme inattendue', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ players: 'Léa', rounds: [] }));

    expect(service.load()).toBeNull();
  });
});
