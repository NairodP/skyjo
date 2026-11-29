import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { buildPodium } from '../../core/logic/podium';
import { GameStateService } from '../../core/services/game-state.service';
import { AnimatedGif } from '../../shared/components/animated-gif/animated-gif';
import { Confetti } from '../../shared/components/confetti/confetti';
import { Icon } from '../../shared/components/icon/icon';
import { RANKING_GIFS, RankingGif } from '../../shared/gifs/ranking-gifs.config';
import { prefersReducedMotion } from '../../shared/utils/motion';

const listFormat = new Intl.ListFormat('fr', { style: 'long', type: 'conjunction' });

// Annonce du vainqueur : maintenue, puis réduite pour laisser place au classement.
const REVEAL_HOLD_MS = 2200;
const REVEAL_END_MS = 2800;

type RevealPhase = 'intro' | 'leaving' | 'done';

function pickRandom<T>(items: readonly T[]): T | undefined {
  return items.length > 0 ? items[Math.floor(Math.random() * items.length)] : undefined;
}

@Component({
  selector: 'app-ranking',
  imports: [AnimatedGif, Confetti, Icon],
  templateUrl: './ranking.html',
  styleUrl: './ranking.scss',
})
export class Ranking {
  private readonly state = inject(GameStateService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly revealTimers: ReturnType<typeof setTimeout>[] = [];

  protected readonly winnerGif: RankingGif | undefined = pickRandom(RANKING_GIFS.winner);
  protected readonly loserGif: RankingGif | undefined = pickRandom(RANKING_GIFS.loser);

  // Sans réduction des animations, l'annonce est sautée.
  protected readonly revealPhase = signal<RevealPhase>(prefersReducedMotion() ? 'done' : 'intro');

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
    if (this.revealPhase() === 'intro') {
      this.revealTimers.push(
        setTimeout(() => this.revealPhase.set('leaving'), REVEAL_HOLD_MS),
        setTimeout(() => this.endReveal(), REVEAL_END_MS),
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

  protected goHome(): void {
    this.state.reset();
    void this.router.navigateByUrl('/');
  }

  private endReveal(): void {
    this.clearRevealTimers();
    this.revealPhase.set('done');
  }

  private clearRevealTimers(): void {
    this.revealTimers.splice(0).forEach((timer) => clearTimeout(timer));
  }

  private namesOf(ids: readonly string[]): string {
    const names = new Map(this.state.players().map((player) => [player.id, player.name]));
    return listFormat.format(ids.map((id) => names.get(id) ?? ''));
  }
}
