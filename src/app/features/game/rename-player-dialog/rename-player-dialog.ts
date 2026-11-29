import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { GameStateService } from '../../../core/services/game-state.service';
import { Icon } from '../../../shared/components/icon/icon';
import { ModalDialog } from '../../../shared/components/modal-dialog/modal-dialog';

@Component({
  selector: 'app-rename-player-dialog',
  imports: [ModalDialog, Icon],
  templateUrl: './rename-player-dialog.html',
})
export class RenamePlayerDialog {
  private readonly state = inject(GameStateService);
  private readonly injector = inject(Injector);
  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');

  readonly open = model(false);
  readonly playerId = input<string | null>(null);
  readonly renamed = output<string>();

  protected readonly player = computed(() =>
    this.state.players().find((item) => item.id === this.playerId()),
  );
  protected readonly draft = signal('');
  protected readonly error = signal<string | null>(null);

  constructor() {
    // Le champ repart du nom actuel à chaque ouverture.
    effect(() => {
      if (this.open()) {
        const name = this.player()?.name ?? '';
        untracked(() => {
          this.draft.set(name);
          this.error.set(null);
        });
      }
    });
  }

  protected onInput(event: Event): void {
    this.draft.set((event.target as HTMLInputElement).value);
    this.error.set(null);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const id = this.playerId();
    if (id === null) {
      return;
    }
    const [issue] = this.state.renamePlayer(id, this.draft());
    if (issue) {
      this.error.set(
        issue.code === 'duplicate'
          ? 'Ce nom est déjà utilisé par un autre joueur.'
          : 'Le nom ne peut pas être vide.',
      );
      afterNextRender(() => this.nameInput()?.nativeElement.focus(), { injector: this.injector });
      return;
    }
    this.renamed.emit(this.player()?.name ?? '');
    this.open.set(false);
  }
}
