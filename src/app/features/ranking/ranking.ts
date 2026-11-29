import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { GameStateService } from '../../core/services/game-state.service';
import { AnimatedGif } from '../../shared/components/animated-gif/animated-gif';
import { Icon } from '../../shared/components/icon/icon';
import { RANKING_GIFS, RankingGif } from '../../shared/gifs/ranking-gifs.config';

const listFormat = new Intl.ListFormat('fr', { style: 'long', type: 'conjunction' });

function pickRandom<T>(items: readonly T[]): T | undefined {
  return items.length > 0 ? items[Math.floor(Math.random() * items.length)] : undefined;
}

@Component({
  selector: 'app-ranking',
  imports: [AnimatedGif, Icon],
  templateUrl: './ranking.html',
  styleUrl: './ranking.scss',
})
export class Ranking {
  private readonly state = inject(GameStateService);
  private readonly router = inject(Router);

  protected readonly winnerGif: RankingGif | undefined = pickRandom(RANKING_GIFS.winner);
  protected readonly loserGif: RankingGif | undefined = pickRandom(RANKING_GIFS.loser);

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

  protected replay(): void {
    this.state.restart();
    void this.router.navigateByUrl('/partie');
  }

  protected goHome(): void {
    this.state.reset();
    void this.router.navigateByUrl('/');
  }

  private namesOf(ids: readonly string[]): string {
    const names = new Map(this.state.players().map((player) => [player.id, player.name]));
    return listFormat.format(ids.map((id) => names.get(id) ?? ''));
  }
}
