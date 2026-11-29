import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { GAME_RULES } from '../../core/models/game.model';
import { GameStateService } from '../../core/services/game-state.service';
import { Icon } from '../../shared/components/icon/icon';
import { HistoryDialog } from './history-dialog/history-dialog';
import { RenamePlayerDialog } from './rename-player-dialog/rename-player-dialog';
import { RoundForm, RoundSavedOutcome } from './round-form/round-form';

type GaugeLevel = 'low' | 'mid' | 'high';

@Component({
  selector: 'app-game',
  imports: [HistoryDialog, RoundForm, Icon, RouterLink, RenamePlayerDialog],
  templateUrl: './game.html',
  styleUrl: './game.scss',
})
export class Game {
  private readonly state = inject(GameStateService);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');

  protected readonly threshold = GAME_RULES.endThreshold;
  protected readonly players = this.state.players;
  protected readonly totals = this.state.totals;
  protected readonly lastRound = this.state.lastRound;
  protected readonly correcting = signal(false);
  protected readonly historyOpen = signal(false);
  protected readonly renameOpen = signal(false);
  protected readonly renamingId = signal<string | null>(null);
  protected readonly liveMessage = signal('');
  protected readonly title = computed(() => {
    const last = this.lastRound();
    if (this.correcting() && last) {
      return `Corriger la manche ${last.number}`;
    }
    return `Manche ${this.state.rounds().length + 1}`;
  });

  // Tableau de bord : total, avancement vers le seuil de fin et joueur en tête (total le plus bas).
  protected readonly scoreboard = computed(() => {
    const totals = this.totals();
    const players = this.players();
    const values = players.map((player) => totals[player.id] ?? 0);
    const lowest = Math.min(...values);
    const hasLeader = this.state.rounds().length > 0 && lowest !== Math.max(...values);
    return players.map((player) => {
      const total = totals[player.id] ?? 0;
      const ratio = Math.min(Math.max(total / this.threshold, 0), 1);
      const level: GaugeLevel = ratio >= 0.85 ? 'high' : ratio >= 0.6 ? 'mid' : 'low';
      return {
        id: player.id,
        name: player.name,
        total,
        percent: Math.round(ratio * 100),
        level,
        leader: hasLeader && total === lowest,
      };
    });
  });

  protected startCorrection(): void {
    this.correcting.set(true);
    this.focusHeading();
  }

  protected openRename(playerId: string): void {
    this.renamingId.set(playerId);
    this.renameOpen.set(true);
  }

  protected onRenamed(name: string): void {
    this.liveMessage.set(`Joueur renommé : ${name}.`);
  }

  protected cancelCorrection(): void {
    this.correcting.set(false);
    this.focusHeading();
  }

  protected onSaved(outcome: RoundSavedOutcome): void {
    this.correcting.set(false);
    const number = this.lastRound()?.number ?? '';
    this.liveMessage.set(
      outcome === 'added' ? `Manche ${number} enregistrée.` : `Manche ${number} corrigée.`,
    );
    if (this.state.status() === 'finished') {
      void this.router.navigateByUrl('/classement');
      return;
    }
    this.focusHeading();
  }

  private focusHeading(): void {
    afterNextRender(() => this.heading()?.nativeElement.focus(), { injector: this.injector });
  }
}
