import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { SCORE_OPTIONS, ScoreByPlayer } from '../../../core/models/game.model';
import { isRoundDoubled } from '../../../core/logic/scoring';
import { RoundIssue } from '../../../core/logic/validation';
import { GameStateService } from '../../../core/services/game-state.service';
import { Icon } from '../../../shared/components/icon/icon';

export type RoundFormMode = 'new' | 'correction';
export type RoundSavedOutcome = 'added' | 'corrected';

let nextFormId = 0;

@Component({
  selector: 'app-round-form',
  imports: [Icon],
  templateUrl: './round-form.html',
  styleUrl: './round-form.scss',
})
export class RoundForm implements OnInit {
  private readonly state = inject(GameStateService);
  private readonly injector = inject(Injector);
  private readonly alert = viewChild<ElementRef<HTMLElement>>('alert');

  readonly mode = input.required<RoundFormMode>();
  readonly saved = output<RoundSavedOutcome>();

  protected readonly groupName = `ender-${nextFormId++}`;
  protected readonly players = this.state.players;
  protected readonly scoreOptions = SCORE_OPTIONS;
  protected readonly endedBy = signal<string | null>(null);
  protected readonly scores = signal<ScoreByPlayer>({});
  protected readonly submitted = signal(false);
  protected readonly issues = signal<RoundIssue[]>([]);
  // Aperçu du doublement : calculé seulement pour l'information de l'utilisateur.
  protected readonly doubled = computed(() => {
    const endedBy = this.endedBy();
    return endedBy !== null && isRoundDoubled({ number: 0, endedBy, scores: this.scores() });
  });
  // Note placée sous la liste : elle décrit le doublement sans alourdir la carte du joueur.
  protected readonly doublingNote = computed(() => {
    if (!this.doubled()) {
      return null;
    }
    const endedBy = this.endedBy();
    const player = this.players().find((item) => item.id === endedBy);
    if (!player) {
      return null;
    }
    const points = this.scoreOf(player.id);
    return { name: player.name, points, doubledPoints: points * 2 };
  });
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
  }

  protected setScore(playerId: string, event: Event): void {
    const points = Number((event.target as HTMLSelectElement).value);
    this.scores.update((scores) => ({ ...scores, [playerId]: points }));
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    const endedBy = this.endedBy() ?? '';
    const scores = this.scores();
    const issues =
      this.mode() === 'correction'
        ? this.state.updateLastRound(endedBy, scores)
        : this.state.addRound(endedBy, scores);
    this.issues.set(issues);
    if (issues.length > 0) {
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
    if (this.mode() === 'correction' && last) {
      this.endedBy.set(last.endedBy);
      this.scores.set({ ...last.scores });
      return;
    }
    this.endedBy.set(null);
    this.scores.set(Object.fromEntries(this.players().map((player) => [player.id, 0])));
  }

  private describe(issue: RoundIssue): string {
    if (issue.code === 'missing-ender') {
      return 'Indiquez qui a terminé la manche.';
    }
    const name = this.players().find((player) => player.id === issue.playerId)?.name ?? '';
    return `Le score de ${name} n'est pas valide.`;
  }
}
