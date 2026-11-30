import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GameStateService } from '../../../core/services/game-state.service';
import { RoundForm } from './round-form';

// L'environnement de test n'implémente pas <dialog> : on simule l'attribut open.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

describe('RoundForm', () => {
  let fixture: ComponentFixture<RoundForm>;
  let root: HTMLElement;
  let state: GameStateService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [RoundForm],
      providers: [provideRouter([])],
    }).compileComponents();

    state = TestBed.inject(GameStateService);
    expect(state.startGame(['Léa', 'Tom'])).toEqual([]);

    fixture = TestBed.createComponent(RoundForm);
    fixture.componentRef.setInput('mode', 'new');
    fixture.detectChanges();
    root = fixture.nativeElement as HTMLElement;
  });

  function chooseEnder(id: string): void {
    Array.from(root.querySelectorAll<HTMLInputElement>('input[type="radio"]'))
      .find((radio) => radio.value === id)
      ?.click();
    fixture.detectChanges();
  }

  function setScore(id: string, value: number): void {
    const select = root.querySelector<HTMLSelectElement>(`#score-${id}`);
    if (select) {
      select.value = String(value);
      select.dispatchEvent(new Event('change'));
    }
    fixture.detectChanges();
  }

  function submit(): void {
    root
      .querySelector<HTMLFormElement>('form')
      ?.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
  }

  function submitPositive(): void {
    root
      .querySelector<HTMLFormElement>('#positive-form')
      ?.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
  }

  it('demande de choisir le joueur qui termine la manche avant de valider', () => {
    submit();

    expect(root.querySelector('#ender-error')?.textContent).toContain('Choisissez');
    expect(state.rounds()).toEqual([]);
  });

  it('indique le doublement automatique quand le joueur qui termine n’est pas le plus bas', () => {
    chooseEnder('p1');
    setScore('p1', 10);
    setScore('p2', 4);

    expect(root.querySelector('#doubled-note')).not.toBeNull();
  });

  it('enregistre la manche et émet « added » quand le joueur qui termine est strictement le plus bas', () => {
    const outcomes: string[] = [];
    fixture.componentInstance.saved.subscribe((outcome) => outcomes.push(outcome));

    chooseEnder('p2');
    setScore('p1', 10);
    setScore('p2', 4);
    submit();

    expect(state.rounds().length).toBe(1);
    expect(state.rounds()[0]?.scores['p2']).toBe(4);
    expect(outcomes).toEqual(['added']);
  });

  it('ouvre l’étape des points positifs au premier envoi puis enregistre le total saisi', () => {
    chooseEnder('p1');
    setScore('p1', 8);
    setScore('p2', 4);
    submit();

    expect(state.rounds()).toEqual([]);
    const input = root.querySelector<HTMLInputElement>('#positive-total');
    expect(input).not.toBeNull();

    input!.value = '10';
    input!.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(root.querySelector('.breakdown')?.textContent).toContain('2 × 10');

    submitPositive();

    expect(state.rounds()[0]?.endedByPositive).toBe(10);
    expect(state.totals()).toEqual({ p1: 20, p2: 4 });
  });

  it('refuse un total de points positifs inférieur au score du joueur qui termine', () => {
    chooseEnder('p1');
    setScore('p1', 8);
    setScore('p2', 4);
    submit();

    const input = root.querySelector<HTMLInputElement>('#positive-total');
    input!.value = '5';
    input!.dispatchEvent(new Event('input'));
    submitPositive();

    expect(state.rounds()).toEqual([]);
    expect(root.querySelector('#positive-total-error')?.textContent).toContain('au moins 8');
  });
});
