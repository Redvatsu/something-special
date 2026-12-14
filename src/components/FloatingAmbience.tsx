import { motion, useReducedMotion } from 'motion/react';
import type { StageId } from '../data/content.ts';

interface FloatingAmbienceProps {
  stage: StageId;
}

const FLOATING_HEARTS = [
  { id: 'h1', left: '7%', delay: 0, duration: 11, size: 14, opacity: 0.35 },
  { id: 'h2', left: '19%', delay: 2.4, duration: 13, size: 11, opacity: 0.28 },
  { id: 'h3', left: '34%', delay: 1.1, duration: 10.5, size: 16, opacity: 0.32 },
  { id: 'h4', left: '53%', delay: 3.6, duration: 12.5, size: 12, opacity: 0.25 },
  { id: 'h5', left: '71%', delay: 0.8, duration: 11.8, size: 15, opacity: 0.34 },
  { id: 'h6', left: '84%', delay: 2.9, duration: 13.4, size: 13, opacity: 0.3 },
  { id: 'h7', left: '93%', delay: 4.4, duration: 10.2, size: 11, opacity: 0.26 },
];

const FALLING_PETALS = [
  { id: 'p1', left: '10%', delay: 0.5, duration: 12, color: '#F2B8C6' },
  { id: 'p2', left: '28%', delay: 3.1, duration: 14, color: '#D98598' },
  { id: 'p3', left: '48%', delay: 1.7, duration: 11.5, color: '#EEE8FA' },
  { id: 'p4', left: '66%', delay: 4.2, duration: 13.2, color: '#F2B8C6' },
  { id: 'p5', left: '86%', delay: 2.0, duration: 12.8, color: '#D98598' },
];

const TWINKLE_STARS = [
  { id: 's1', left: '12%', top: '18%', delay: 0 },
  { id: 's2', left: '85%', top: '14%', delay: 1.1 },
  { id: 's3', left: '22%', top: '76%', delay: 0.6 },
  { id: 's4', left: '78%', top: '72%', delay: 1.8 },
  { id: 's5', left: '50%', top: '12%', delay: 2.3 },
];

export function FloatingAmbience({ stage }: FloatingAmbienceProps) {
  const prefersReducedMotion = useReducedMotion();
  const isRomantic = stage === 'buildup' || stage === 'proposal';
  const isCelebration = stage === 'celebration';

  if (prefersReducedMotion) {
    return null;
  }

  const hearts = isCelebration
    ? [
        ...FLOATING_HEARTS,
        { id: 'h8', left: '25%', delay: 0.4, duration: 9, size: 18, opacity: 0.45 },
        { id: 'h9', left: '62%', delay: 1.5, duration: 8.5, size: 17, opacity: 0.42 },
        { id: 'h10', left: '42%', delay: 2.2, duration: 9.8, size: 14, opacity: 0.38 },
      ]
    : FLOATING_HEARTS;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {/* Floating tiny hearts */}
      {hearts.map((heart) => (
        <motion.div
          key={heart.id}
          style={{ left: heart.left, bottom: '-24px' }}
          animate={{
            y: ['0vh', '-110vh'],
            x: [0, 12, -10, 6, 0],
            opacity: [0, heart.opacity, heart.opacity, 0],
          }}
          transition={{
            duration: heart.duration,
            delay: heart.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute will-change-transform"
        >
          <svg
            width={heart.size}
            height={heart.size}
            viewBox="0 0 24 24"
            fill={isCelebration ? '#D98598' : '#F2B8C6'}
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </motion.div>
      ))}

      {/* Falling rose petals on romantic build-up, proposal, and celebration */}
      {(isRomantic || isCelebration) &&
        FALLING_PETALS.map((petal) => (
          <motion.div
            key={petal.id}
            style={{ left: petal.left, top: '-24px' }}
            animate={{
              y: ['0vh', '110vh'],
              x: [0, 22, -18, 14, 0],
              rotate: [0, 140, 260, 360],
              opacity: [0, 0.55, 0.5, 0],
            }}
            transition={{
              duration: petal.duration,
              delay: petal.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            className="absolute will-change-transform"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 3C7 6 5 12 8 17C10 20 14 20 16 17C19 12 17 6 12 3Z"
                fill={petal.color}
                fillOpacity="0.65"
              />
            </svg>
          </motion.div>
        ))}

      {/* Gentle twinkling sparkles */}
      {TWINKLE_STARS.map((star) => (
        <motion.div
          key={star.id}
          style={{ left: star.left, top: star.top }}
          animate={{
            opacity: [0.15, 0.65, 0.15],
            scale: [0.85, 1.15, 0.85],
          }}
          transition={{
            duration: 3.6,
            delay: star.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute will-change-transform"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#A99ACB">
            <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
