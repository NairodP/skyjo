import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChildren,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { GAME_RULES } from '../../core/models/game.model';
import { PlayerNameIssue, validatePlayerNames } from '../../core/logic/validation';
import { GameStateService } from '../../core/services/game-state.service';
import { Icon } from '../../shared/components/icon/icon';

interface PlayerRow {
  readonly key: number;
  readonly name: string;
}

function describeIssue(issue: PlayerNameIssue): string {
  const position = (issue.index ?? 0) + 1;
  switch (issue.code) {
    case 'too-few':
      return `Il faut au moins ${GAME_RULES.minPlayers} joueurs.`;
    case 'too-many':
      return `Il ne peut pas y avoir plus de ${GAME_RULES.maxPlayers} joueurs.`;
    case 'empty':
      return `Le nom du joueur ${position} est vide.`;
    case 'duplicate':
      return `Le nom du joueur ${position} est déjà utilisé.`;
  }
}

function withDefaultName(row: PlayerRow, index: number): PlayerRow {
  return row.name.trim() === '' ? { ...row, name: `Joueur ${index + 1}` } : row;
}

@Component({
  selector: 'app-players',
  imports: [RouterLink, Icon],
  templateUrl: './players.html',
  styleUrl: './players.scss',
})
export class Players {
  private readonly state = inject(GameStateService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly injector = inject(Injector);
  private readonly nameInputs = viewChildren<ElementRef<HTMLInputElement>>('nameInput');

  protected readonly minPlayers = GAME_RULES.minPlayers;
  protected readonly maxPlayers = GAME_RULES.maxPlayers;
  protected readonly describe = describeIssue;
  // Accès depuis le classement : on repart des joueurs de la partie terminée.
  protected readonly isEditing =
    this.route.snapshot.queryParamMap.get('modifier') === 'true' && this.state.players().length > 0;
  protected readonly rows = signal<PlayerRow[]>(this.initialRows());
  private nextKey = this.rows().length + 1;
  protected readonly submitted = signal(false);
  protected readonly liveMessage = signal('');
  protected readonly removeBlockedMessage = signal<string | null>(null);
  protected readonly issues = computed(() =>
    validatePlayerNames(this.rows().map((row) => row.name)),
  );
  // Les erreurs ne s'affichent qu'après une première tentative de validation.
  protected readonly visibleIssues = computed(() => (this.submitted() ? this.issues() : []));
  protected readonly canAdd = computed(() => this.rows().length < GAME_RULES.maxPlayers);
  protected readonly canRemove = computed(() => this.rows().length > GAME_RULES.minPlayers);

  protected errorFor(index: number): string | null {
    const issue = this.visibleIssues().find((item) => item.index === index);
    return issue ? describeIssue(issue) : null;
  }

  protected selectAll(event: FocusEvent): void {
    (event.target as HTMLInputElement).select();
  }

  protected rename(key: number, event: Event): void {
    const name = (event.target as HTMLInputElement).value;
    this.rows.update((rows) => rows.map((row) => (row.key === key ? { ...row, name } : row)));
  }

  // Un nom vidé est remplacé par « Joueur n » dès que la saisie quitte le champ.
  protected restoreDefaultName(index: number): void {
    this.rows.update((rows) => rows.map((row, i) => (i === index ? withDefaultName(row, i) : row)));
  }

  protected addPlayer(): void {
    if (!this.canAdd()) {
      return;
    }
    this.removeBlockedMessage.set(null);
    this.rows.update((rows) => [...rows, { key: this.nextKey++, name: '' }]);
    this.liveMessage.set(`Joueur ajouté, ${this.rows().length} joueurs.`);
    this.focusInput(this.rows().length - 1);
  }

  protected removePlayer(key: number): void {
    const index = this.rows().findIndex((row) => row.key === key);
    if (index < 0) {
      return;
    }
    if (!this.canRemove()) {
      const message = `Il faut au moins ${GAME_RULES.minPlayers} joueurs pour lancer une partie.`;
      this.removeBlockedMessage.set(message);
      this.liveMessage.set(message);
      return;
    }
    this.removeBlockedMessage.set(null);
    this.rows.update((rows) => rows.filter((row) => row.key !== key));
    this.liveMessage.set(`Joueur supprimé, ${this.rows().length} joueurs.`);
    this.focusInput(Math.max(0, index - 1));
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    this.rows.update((rows) => rows.map((row, i) => withDefaultName(row, i)));
    const issues = this.state.startGame(this.rows().map((row) => row.name));

    if (issues.length > 0) {
      const firstInvalid = issues.find((issue) => issue.index !== undefined)?.index;
      if (firstInvalid !== undefined) {
        this.focusInput(firstInvalid);
      }
      return;
    }
    void this.router.navigateByUrl('/partie');
  }

  private initialRows(): PlayerRow[] {
    if (this.isEditing) {
      return this.state.players().map((player, index) => ({ key: index + 1, name: player.name }));
    }
    return [
      { key: 1, name: 'Joueur 1' },
      { key: 2, name: 'Joueur 2' },
    ];
  }

  private focusInput(index: number): void {
    afterNextRender(() => this.nameInputs()[index]?.nativeElement.focus(), {
      injector: this.injector,
    });
  }
}
