import { motion, useReducedMotion } from 'motion/react';
import { SITE_CONTENT, type StageId } from '../data/content.ts';

interface ProgressHeartsProps {
  currentStage: StageId;
}

export function ProgressHearts({ currentStage }: ProgressHeartsProps) {
  const prefersReducedMotion = useReducedMotion();
  const currentIndex = SITE_CONTENT.stages.findIndex((s) => s.id === currentStage);

  return (
    <nav
      aria-label="Story progress"
      className="flex items-center justify-center gap-2 sm:gap-2.5 px-3 py-1.5 rounded-full bg-white/75 backdrop-blur-sm border border-[#D98598]/20 shadow-[0_4px_14px_-8px_rgba(73,55,70,0.18)]"
    >
      {SITE_CONTENT.stages.map((stage, idx) => {
        const isActive = idx === currentIndex;
        const isVisited = idx < currentIndex;

        return (
          <motion.span
            key={stage.id}
            title={stage.label}
            aria-current={isActive ? 'step' : undefined}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    scale: isActive ? 1.25 : 1,
                    opacity: isActive || isVisited ? 1 : 0.4,
                  }
            }
            transition={{ duration: 0.25 }}
            className="inline-flex items-center justify-center"
          >
            {isActive || isVisited ? (
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill={isActive ? '#D98598' : '#F2B8C6'}
                aria-hidden="true"
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            ) : (
              <span className="w-2 h-2 rounded-full bg-[#D98598]/45 block" />
            )}
          </motion.span>
        );
      })}
    </nav>
  );
}
