import { Component } from '@angular/core';
import { prefersReducedMotion } from '../../utils/motion';

interface ConfettiPiece {
  left: number;
  delay: number;
  duration: number;
  drift: number;
  spin: number;
  tone: string;
  round: boolean;
}

const TONES = [
  'var(--color-primary)',
  'var(--color-secondary)',
  'var(--color-success)',
  'var(--color-warning)',
];
const PIECE_COUNT = 40;

function random(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function createPieces(): ConfettiPiece[] {
  return Array.from({ length: PIECE_COUNT }, () => ({
    left: random(0, 100),
    delay: random(0, 0.4),
    duration: random(1.6, 2.4),
    drift: random(-60, 60),
    spin: random(-720, 720),
    tone: TONES[Math.floor(random(0, TONES.length))] ?? TONES[0],
    round: Math.random() < 0.3,
  }));
}

// Pluie de confettis décorative aux couleurs de la palette. Rien n'est affiché si les animations sont réduites.
@Component({
  selector: 'app-confetti',
  templateUrl: './confetti.html',
  styleUrl: './confetti.scss',
})
export class Confetti {
  protected readonly pieces = prefersReducedMotion() ? [] : createPieces();
}
