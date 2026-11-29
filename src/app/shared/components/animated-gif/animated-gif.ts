import { Component, computed, input, signal } from '@angular/core';
import { RankingGif } from '../../gifs/ranking-gifs.config';

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Affiche un GIF animé avec un bouton pause/lecture. En pause, l'image fixe est affichée.
// Si l'utilisateur demande une réduction des animations, le GIF démarre en pause.
@Component({
  selector: 'app-animated-gif',
  templateUrl: './animated-gif.html',
  styleUrl: './animated-gif.scss',
})
export class AnimatedGif {
  readonly gif = input.required<RankingGif>();
  // Image principale de la page (LCP) : chargée sans attendre.
  readonly priority = input(false);

  protected readonly playing = signal(!prefersReducedMotion());
  protected readonly currentSrc = computed(() =>
    this.playing() ? this.gif().src : this.gif().still,
  );

  protected toggle(): void {
    this.playing.update((isPlaying) => !isPlaying);
  }
}
