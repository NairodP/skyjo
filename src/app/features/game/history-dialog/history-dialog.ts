import { Component, computed, inject, model } from '@angular/core';
import { getRoundPoints, isRoundDoubled } from '../../../core/logic/scoring';
import { GameStateService } from '../../../core/services/game-state.service';
import { Icon } from '../../../shared/components/icon/icon';
import { ModalDialog } from '../../../shared/components/modal-dialog/modal-dialog';

@Component({
  selector: 'app-history-dialog',
  imports: [ModalDialog, Icon],
  templateUrl: './history-dialog.html',
  styleUrl: './history-dialog.scss',
})
export class HistoryDialog {
  private readonly state = inject(GameStateService);

  readonly open = model(false);

  protected readonly players = this.state.players;
  protected readonly totals = this.state.totals;
  protected readonly rows = computed(() => {
    const names = new Map(this.players().map((player) => [player.id, player.name]));
    return this.state.rounds().map((round) => ({
      number: round.number,
      endedBy: round.endedBy,
      endedByName: names.get(round.endedBy) ?? '',
      doubled: isRoundDoubled(round),
      points: getRoundPoints(round),
    }));
  });
}
