import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { useReducedMotion } from 'motion/react';

export function ConfettiBurst() {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;

    const palette = ['#D98598', '#F2B8C6', '#A99ACB', '#FFF9F3', '#E8B87E'];

    const burst = () => {
      void confetti({
        particleCount: 70,
        spread: 75,
        origin: { y: 0.62 },
        colors: palette,
        disableForReducedMotion: true,
      });
    };

    burst();

    const timer1 = window.setTimeout(() => {
      void confetti({
        particleCount: 45,
        angle: 60,
        spread: 55,
        origin: { x: 0.1, y: 0.7 },
        colors: palette,
        disableForReducedMotion: true,
      });
      void confetti({
        particleCount: 45,
        angle: 120,
        spread: 55,
        origin: { x: 0.9, y: 0.7 },
        colors: palette,
        disableForReducedMotion: true,
      });
    }, 380);

    const timer2 = window.setTimeout(() => {
      void confetti({
        particleCount: 55,
        spread: 95,
        origin: { y: 0.5 },
        colors: palette,
        disableForReducedMotion: true,
      });
    }, 950);

    return () => {
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
    };
  }, [prefersReducedMotion]);

  return null;
}
