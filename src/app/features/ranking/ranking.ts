import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { buildPodium } from '../../core/logic/podium';
import { GameStateService } from '../../core/services/game-state.service';
import { Icon } from '../../shared/components/icon/icon';
import { prefersReducedMotion } from '../../shared/utils/motion';
import {
  COUNTDOWN_STEP_MS,
  COUNTDOWN_VALUES,
  RevealPhase,
  WinnerReveal,
} from './winner-reveal/winner-reveal';

const listFormat = new Intl.ListFormat('fr', { style: 'long', type: 'conjunction' });

// Annonce du vainqueur : compte à rebours, révélation maintenue, puis réduction pour laisser place au classement.
const COUNTDOWN_MS = COUNTDOWN_VALUES.length * COUNTDOWN_STEP_MS;
const WINNER_HOLD_MS = 2400;
// Délai (0,3 s) puis fondu (0,6 s) de `.reveal--leaving` : l'annonce ne doit être retirée qu'une fois invisible.
const REVEAL_LEAVE_MS = 900;

@Component({
  selector: 'app-ranking',
  imports: [Icon, RouterLink, WinnerReveal],
  templateUrl: './ranking.html',
  styleUrl: './ranking.scss',
})
export class Ranking {
  private readonly state = inject(GameStateService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly revealTimers: ReturnType<typeof setTimeout>[] = [];
  private readonly title = viewChild<ElementRef<HTMLElement>>('rankingTitle');

  // Sans réduction des animations, l'annonce est sautée.
  protected readonly revealPhase = signal<RevealPhase>(
    prefersReducedMotion() ? 'done' : 'countdown',
  );

  protected readonly winnerNames = computed(() => this.namesOf(this.state.winnerIds()));
  protected readonly loserNames = computed(() => this.namesOf(this.state.loserIds()));
  protected readonly isTie = computed(() => this.state.winnerIds().length > 1);
  protected readonly hasLoser = computed(() => this.state.loserIds().length > 0);
  protected readonly hasSeveralLosers = computed(() => this.state.loserIds().length > 1);

  protected readonly standings = computed(() => {
    const totals = this.state.totals();
    const values = Object.values(totals);
    return this.state
      .players()
      .map((player) => {
        const total = totals[player.id] ?? 0;
        return {
          id: player.id,
          name: player.name,
          total,
          rank: 1 + values.filter((value) => value < total).length,
        };
      })
      .sort((a, b) => a.total - b.total);
  });

  protected readonly podium = computed(() => buildPodium(this.standings()));

  constructor() {
    if (this.revealPhase() !== 'done') {
      this.revealTimers.push(
        setTimeout(() => this.revealPhase.set('winner'), COUNTDOWN_MS),
        setTimeout(() => this.revealPhase.set('leaving'), COUNTDOWN_MS + WINNER_HOLD_MS),
        setTimeout(() => this.endReveal(), COUNTDOWN_MS + WINNER_HOLD_MS + REVEAL_LEAVE_MS),
      );
    }
    this.destroyRef.onDestroy(() => this.clearRevealTimers());
  }

  protected skipReveal(): void {
    this.endReveal();
  }

  protected replay(): void {
    this.state.restart();
    void this.router.navigateByUrl('/partie');
  }

  protected editPlayers(): void {
    void this.router.navigate(['/joueurs'], { queryParams: { modifier: 'true' } });
  }

  // Le bouton « Passer » disparaît : le focus est rendu au titre de la page.
  private endReveal(): void {
    if (this.revealPhase() === 'done') {
      return;
    }
    this.clearRevealTimers();
    this.revealPhase.set('done');
    afterNextRender(() => this.title()?.nativeElement.focus(), { injector: this.injector });
  }

  private clearRevealTimers(): void {
    this.revealTimers.splice(0).forEach((timer) => clearTimeout(timer));
  }

  private namesOf(ids: readonly string[]): string {
    const names = new Map(this.state.players().map((player) => [player.id, player.name]));
    return listFormat.format(ids.map((id) => names.get(id) ?? ''));
  }
}
