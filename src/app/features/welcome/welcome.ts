import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { GameStateService } from '../../core/services/game-state.service';
import { ModalDialog } from '../../shared/components/modal-dialog/modal-dialog';
import { Icon } from '../../shared/components/icon/icon';

@Component({
  selector: 'app-welcome',
  imports: [RouterLink, ModalDialog, Icon],
  templateUrl: './welcome.html',
  styleUrl: './welcome.scss',
})
export class Welcome {
  private readonly state = inject(GameStateService);
  private readonly router = inject(Router);

  protected readonly status = this.state.status;
  protected readonly confirmOpen = signal(false);

  // Une partie engagée (en cours ou terminée) est effacée uniquement après confirmation.
  protected start(): void {
    if (this.status() !== 'setup') {
      this.confirmOpen.set(true);
      return;
    }
    void this.router.navigateByUrl('/joueurs');
  }

  protected startNewGame(): void {
    this.state.reset();
    this.confirmOpen.set(false);
    void this.router.navigateByUrl('/joueurs');
  }
}
