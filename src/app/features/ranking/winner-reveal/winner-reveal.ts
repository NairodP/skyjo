import { Component, input, output } from '@angular/core';
import { Confetti } from '../../../shared/components/confetti/confetti';
import { Icon } from '../../../shared/components/icon/icon';

export const COUNTDOWN_VALUES = [3, 2, 1] as const;
export const COUNTDOWN_STEP_MS = 800;

export type RevealPhase = 'countdown' | 'winner' | 'leaving' | 'done';

// Annonce plein écran du vainqueur : compte à rebours, révélation avec confettis, puis réduction.
@Component({
  selector: 'app-winner-reveal',
  imports: [Confetti, Icon],
  templateUrl: './winner-reveal.html',
  styleUrl: './winner-reveal.scss',
})
export class WinnerReveal {
  readonly phase = input.required<RevealPhase>();
  readonly winnerNames = input.required<string>();
  readonly isTie = input.required<boolean>();
  readonly skipped = output<void>();

  protected readonly countdownValues = COUNTDOWN_VALUES;
  protected readonly countdownStepMs = COUNTDOWN_STEP_MS;
}
