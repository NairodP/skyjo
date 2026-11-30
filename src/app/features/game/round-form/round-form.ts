import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { SCORE_OPTIONS, ScoreByPlayer } from '../../../core/models/game.model';
import { isDoubled } from '../../../core/logic/scoring';
import { isValidPositiveTotal, RoundIssue } from '../../../core/logic/validation';
import { GameStateService } from '../../../core/services/game-state.service';
import { Icon } from '../../../shared/components/icon/icon';
import { ModalDialog } from '../../../shared/components/modal-dialog/modal-dialog';

export type RoundFormMode = 'new' | 'correction';
export type RoundSavedOutcome = 'added' | 'corrected';

let nextFormId = 0;

@Component({
  selector: 'app-round-form',
  imports: [Icon, ModalDialog],
  templateUrl: './round-form.html',
  styleUrl: './round-form.scss',
})
export class RoundForm implements OnInit {
  private readonly state = inject(GameStateService);
  private readonly injector = inject(Injector);
  private readonly alert = viewChild<ElementRef<HTMLElement>>('alert');
  private readonly positiveInput = viewChild<ElementRef<HTMLInputElement>>('positiveInput');

  readonly mode = input.required<RoundFormMode>();
  readonly saved = output<RoundSavedOutcome>();

  protected readonly groupName = `ender-${nextFormId++}`;
  protected readonly players = this.state.players;
  protected readonly scoreOptions = SCORE_OPTIONS;
  protected readonly endedBy = signal<string | null>(null);
  protected readonly scores = signal<ScoreByPlayer>({});
  protected readonly submitted = signal(false);
  protected readonly issues = signal<RoundIssue[]>([]);
  // Étape conditionnelle, dans une modale : ouverte seulement si la manche est doublée.
  protected readonly positiveStepOpen = model(false);
  protected readonly positiveTotal = signal<number | null>(null);
  protected readonly positiveSubmitted = signal(false);
  protected readonly doubled = computed(() => {
    const endedBy = this.endedBy();
    return endedBy !== null && isDoubled(endedBy, this.scores());
  });
  protected readonly showPositiveStep = computed(() => this.positiveStepOpen() && this.doubled());
  protected readonly doublingName = computed(() => {
    const endedBy = this.endedBy();
    return this.doubled() ? (this.players().find((item) => item.id === endedBy)?.name ?? '') : '';
  });
  protected readonly enderScore = computed(() => {
    const endedBy = this.endedBy();
    return endedBy === null ? 0 : this.scoreOf(endedBy);
  });
  protected readonly positiveMin = computed(() => Math.max(0, this.enderScore()));
  protected readonly positiveValid = computed(() =>
    isValidPositiveTotal(this.positiveTotal(), this.enderScore()),
  );
  protected readonly positiveError = computed(() =>
    this.positiveSubmitted() && !this.positiveValid()
      ? `Indiquez un nombre entier, au moins ${this.positiveMin()}.`
      : null,
  );
  // Décomposition affichée dès qu'un total positif valide est saisi.
  protected readonly breakdown = computed(() => {
    const total = this.positiveTotal();
    const score = this.enderScore();
    if (!this.showPositiveStep() || !isValidPositiveTotal(total, score)) {
      return null;
    }
    const negatives = score - total;
    return { score, negatives, positives: total, final: 2 * total };
  });
  protected readonly submitLabel = computed(() =>
    this.mode() === 'correction' ? 'Valider la correction' : 'Valider la manche',
  );
  protected readonly saveLabel = computed(() =>
    this.mode() === 'correction' ? 'Enregistrer la correction' : 'Enregistrer la manche',
  );
  protected readonly issueMessages = computed(() =>
    this.issues().map((issue) => this.describe(issue)),
  );

  ngOnInit(): void {
    this.initialise();
  }

  protected scoreOf(playerId: string): number {
    return this.scores()[playerId] ?? 0;
  }

  protected setEnder(playerId: string): void {
    this.endedBy.set(playerId);
    this.positiveStepOpen.set(false);
  }

  protected setScore(playerId: string, event: Event): void {
    const points = Number((event.target as HTMLSelectElement).value);
    this.scores.update((scores) => ({ ...scores, [playerId]: points }));
    this.positiveStepOpen.set(false);
  }

  protected setPositiveTotal(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.positiveTotal.set(value === '' ? null : Number(value));
  }

  protected closePositiveStep(): void {
    this.positiveStepOpen.set(false);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    if (this.doubled()) {
      this.openPositiveStep();
      return;
    }
    this.save(undefined);
  }

  protected onPositiveSubmit(event: Event): void {
    event.preventDefault();
    this.positiveSubmitted.set(true);
    if (!this.positiveValid()) {
      afterNextRender(() => this.positiveInput()?.nativeElement.focus(), {
        injector: this.injector,
      });
      return;
    }
    this.save(this.positiveTotal() ?? undefined);
  }

  private openPositiveStep(): void {
    this.positiveSubmitted.set(false);
    this.issues.set([]);
    this.positiveStepOpen.set(true);
    afterNextRender(() => this.positiveInput()?.nativeElement.focus(), { injector: this.injector });
  }

  private save(positive: number | undefined): void {
    const endedBy = this.endedBy() ?? '';
    const scores = this.scores();
    const issues =
      this.mode() === 'correction'
        ? this.state.updateLastRound(endedBy, scores, positive)
        : this.state.addRound(endedBy, scores, positive);
    this.issues.set(issues);
    if (issues.length > 0) {
      this.positiveStepOpen.set(false);
      afterNextRender(() => this.alert()?.nativeElement.focus(), { injector: this.injector });
      return;
    }
    this.initialise();
    this.submitted.set(false);
    this.saved.emit(this.mode() === 'correction' ? 'corrected' : 'added');
  }

  // En correction, la saisie repart des valeurs enregistrées de la dernière manche.
  private initialise(): void {
    const last = this.state.lastRound();
    this.positiveStepOpen.set(false);
    this.positiveSubmitted.set(false);
    if (this.mode() === 'correction' && last) {
      this.endedBy.set(last.endedBy);
      this.scores.set({ ...last.scores });
      this.positiveTotal.set(last.endedByPositive ?? null);
      return;
    }
    this.endedBy.set(null);
    this.scores.set(Object.fromEntries(this.players().map((player) => [player.id, 0])));
    this.positiveTotal.set(null);
  }

  private describe(issue: RoundIssue): string {
    if (issue.code === 'missing-ender') {
      return 'Indiquez qui a terminé la manche.';
    }
    const name = this.players().find((player) => player.id === issue.playerId)?.name ?? '';
    if (issue.code === 'invalid-positive-total') {
      return `Indiquez le total des points positifs de ${name} (au moins ${this.positiveMin()}).`;
    }
    return `Le score de ${name} n'est pas valide.`;
  }
}
