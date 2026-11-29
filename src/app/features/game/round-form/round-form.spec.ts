import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GameStateService } from '../../../core/services/game-state.service';
import { RoundForm } from './round-form';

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
});
