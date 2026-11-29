import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RankingGif } from '../../gifs/ranking-gifs.config';
import { AnimatedGif } from './animated-gif';

const gif: RankingGif = {
  src: 'gifs/test.gif',
  still: 'gifs/test-still.png',
  alt: 'Texte alternatif',
  author: 'Auteur',
  license: { name: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/deed.fr' },
  sourceUrl: 'https://example.com/test',
};

describe('AnimatedGif', () => {
  let fixture: ComponentFixture<AnimatedGif>;
  let root: HTMLElement;
  const originalMatchMedia = window.matchMedia;

  function stubReducedMotion(matches: boolean): void {
    window.matchMedia = (query: string) => ({ matches, media: query }) as MediaQueryList;
  }

  async function create(reducedMotion: boolean): Promise<void> {
    stubReducedMotion(reducedMotion);
    await TestBed.configureTestingModule({ imports: [AnimatedGif] }).compileComponents();
    fixture = TestBed.createComponent(AnimatedGif);
    fixture.componentRef.setInput('gif', gif);
    fixture.detectChanges();
    root = fixture.nativeElement as HTMLElement;
  }

  function image(): HTMLImageElement {
    return root.querySelector('img') as HTMLImageElement;
  }

  function toggleButton(): HTMLButtonElement {
    return root.querySelector('button') as HTMLButtonElement;
  }

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('lit le GIF animé par défaut', async () => {
    await create(false);

    expect(image().getAttribute('src')).toBe(gif.src);
    expect(toggleButton().textContent.trim()).toBe('Mettre en pause');
  });

  it('affiche l’image fixe en pause puis relance l’animation', async () => {
    await create(false);

    toggleButton().click();
    fixture.detectChanges();
    expect(image().getAttribute('src')).toBe(gif.still);
    expect(toggleButton().textContent.trim()).toBe("Lire l'animation");

    toggleButton().click();
    fixture.detectChanges();
    expect(image().getAttribute('src')).toBe(gif.src);
  });

  it('démarre en pause lorsque la réduction des animations est demandée', async () => {
    await create(true);

    expect(image().getAttribute('src')).toBe(gif.still);
    expect(toggleButton().textContent.trim()).toBe("Lire l'animation");
  });
});
