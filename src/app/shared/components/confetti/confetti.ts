import { Component, computed, input } from '@angular/core';
import { prefersReducedMotion } from '../../utils/motion';

// `rain` : pluie qui tombe depuis le haut ; `burst` : explosion radiale depuis le centre.
export type ConfettiMode = 'rain' | 'burst';

interface ConfettiPiece {
  left: number;
  delay: number;
  duration: number;
  drift: number;
  lift: number;
  spin: number;
  tone: string;
  round: boolean;
}

const TONES = [
  'var(--color-primary)',
  'var(--color-secondary)',
  'var(--color-success)',
  'var(--color-warning)',
  'var(--color-background)',
];

function random(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function createPiece(mode: ConfettiMode): ConfettiPiece {
  const burst = mode === 'burst';
  return {
    left: burst ? 50 : random(0, 100),
    delay: burst ? random(0, 0.12) : random(0, 0.4),
    duration: burst ? random(1.2, 1.8) : random(1.6, 2.4),
    drift: burst ? random(-240, 240) : random(-60, 60),
    lift: burst ? random(-340, -90) : 0,
    spin: random(-720, 720),
    tone: TONES[Math.floor(random(0, TONES.length))] ?? TONES[0],
    round: Math.random() < 0.3,
  };
}

// Confettis décoratifs aux couleurs de la palette. Rien n'est affiché si les animations sont réduites.
@Component({
  selector: 'app-confetti',
  templateUrl: './confetti.html',
  styleUrl: './confetti.scss',
})
export class Confetti {
  readonly mode = input<ConfettiMode>('rain');
  readonly count = input(40);

  protected readonly pieces = computed<ConfettiPiece[]>(() =>
    prefersReducedMotion()
      ? []
      : Array.from({ length: this.count() }, () => createPiece(this.mode())),
  );
}
