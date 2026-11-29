import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { LeaveGameConfirmService } from './core/services/leave-game-confirm.service';
import { ModalDialog } from './shared/components/modal-dialog/modal-dialog';

@Component({
  imports: [RouterLink, RouterOutlet, ModalDialog],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly mainContent = viewChild.required<ElementRef<HTMLElement>>('mainContent');
  protected readonly leaveGame = inject(LeaveGameConfirmService);

  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.mainContent().nativeElement.focus();
  }
}
