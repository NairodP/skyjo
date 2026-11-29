import { Component, effect, ElementRef, input, model, untracked, viewChild } from '@angular/core';

let nextDialogId = 0;

// Dialogue modal natif (<dialog>) : focus piégé, Échap, restitution du focus à l'ouverture.
@Component({
  selector: 'app-modal-dialog',
  templateUrl: './modal-dialog.html',
  styleUrl: './modal-dialog.scss',
})
export class ModalDialog {
  readonly title = input.required<string>();
  readonly open = model(false);

  protected readonly titleId = `modal-title-${nextDialogId++}`;
  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  private returnFocusTo: HTMLElement | null = null;

  constructor() {
    effect(() => {
      const element = this.dialog()?.nativeElement;
      if (!element) {
        return;
      }
      const isOpen = this.open();
      untracked(() => {
        if (isOpen && !element.open) {
          this.returnFocusTo =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
          element.showModal();
        } else if (!isOpen && element.open) {
          element.close();
        }
      });
    });
  }

  protected onClosed(): void {
    this.open.set(false);
    this.returnFocusTo?.focus();
    this.returnFocusTo = null;
  }
}
