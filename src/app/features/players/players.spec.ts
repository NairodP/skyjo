import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { GameStateService } from '../../core/services/game-state.service';
import { Players } from './players';

describe('Players', () => {
  let fixture: ComponentFixture<Players>;
  let root: HTMLElement;
  let router: Router;
  let state: GameStateService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Players],
      providers: [provideRouter([{ path: 'partie', children: [] }])],
    }).compileComponents();

    fixture = TestBed.createComponent(Players);
    fixture.detectChanges();
    root = fixture.nativeElement as HTMLElement;
    router = TestBed.inject(Router);
    state = TestBed.inject(GameStateService);
  });

  function typeNames(names: string[]): void {
    const inputs = root.querySelectorAll<HTMLInputElement>('input.field__control');
    names.forEach((name, index) => {
      inputs[index].value = name;
      inputs[index].dispatchEvent(new Event('input'));
    });
    fixture.detectChanges();
  }

  function submit(): void {
    root
      .querySelector<HTMLFormElement>('form')
      ?.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
  }

  it('refuse deux noms identiques, affiche l’erreur et reste sur la page', async () => {
    typeNames(['Léa', 'léa']);
    submit();
    await fixture.whenStable();

    expect(root.querySelector('[role="alert"]')?.textContent).toContain('déjà utilisé');
    expect(state.status()).toBe('setup');
    expect(router.url).not.toBe('/partie');
  });

  it('démarre la partie avec les noms saisis et navigue vers /partie', async () => {
    typeNames(['Léa', 'Tom']);
    submit();
    await fixture.whenStable();

    expect(state.status()).toBe('playing');
    expect(state.players().map((player) => player.name)).toEqual(['Léa', 'Tom']);
    expect(router.url).toBe('/partie');
  });
});
