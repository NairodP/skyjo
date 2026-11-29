import { Injectable, signal } from '@angular/core';

// Confirmation avant de quitter une partie en cours : le dialogue est affiché par l'application entière.
@Injectable({ providedIn: 'root' })
export class LeaveGameConfirmService {
  readonly open = signal(false);
  private pending: ((confirmed: boolean) => void) | null = null;

  ask(): Promise<boolean> {
    this.answer(false);
    this.open.set(true);
    return new Promise((resolve) => {
      this.pending = resolve;
    });
  }

  answer(confirmed: boolean): void {
    const resolve = this.pending;
    this.pending = null;
    this.open.set(false);
    resolve?.(confirmed);
  }
}
