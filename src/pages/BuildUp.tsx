import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RomanticButton } from '../components/Button.tsx';
import { StoryImage } from '../components/StoryImage.tsx';
import { SITE_CONTENT } from '../data/content.ts';

interface BuildUpProps {
  onContinue: () => void;
}

export function BuildUp({ onContinue }: BuildUpProps) {
  const prefersReducedMotion = useReducedMotion();
  const lines = SITE_CONTENT.buildUp.lines;
  const [visibleCount, setVisibleCount] = useState(prefersReducedMotion ? lines.length : 1);
  const [showButton, setShowButton] = useState(Boolean(prefersReducedMotion));

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisibleCount(lines.length);
      setShowButton(true);
      return;
    }

    const timers: number[] = [];
    for (let i = 1; i < lines.length; i++) {
      timers.push(
        window.setTimeout(() => {
          setVisibleCount(i + 1);
        }, i * 1350),
      );
    }

    timers.push(
      window.setTimeout(() => {
        setShowButton(true);
      }, lines.length * 1350 + 450),
    );

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [lines.length, prefersReducedMotion]);

  return (
    <section className="relative z-10 w-full max-w-3xl mx-auto px-5 py-6 sm:py-10 flex flex-col items-center text-center">
      {/* Subtle twilight glow behind the storybook illustration */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[340px] sm:max-w-[420px]"
      >
        <div
          aria-hidden="true"
          className="absolute -inset-4 rounded-3xl bg-gradient-to-b from-[#EEE8FA]/70 via-[#FCE8EC]/55 to-transparent blur-2xl -z-10"
        />
        <StoryImage
          src={SITE_CONTENT.illustrations.bearsStargazing}
          alt="Two cute pastel storybook bears sitting together under a twilight sky"
          aspectClass="aspect-[4/3]"
        />
      </motion.div>

      {/* Cinematic line-by-line prose sequence */}
      <div className="mt-9 space-y-5 max-w-xl min-h-[235px] flex flex-col justify-start">
        {lines.map((line, index) => {
          const isVisible = index < visibleCount;
          const isLatest = index === visibleCount - 1;
          const isLastLine = index === lines.length - 1;
          return (
            <motion.p
              key={index}
              initial={false}
              animate={{
                opacity: isVisible ? (isLatest || isLastLine ? 1 : 0.78) : 0,
                y: isVisible ? 0 : 12,
              }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className={
                isLastLine
                  ? 'font-display text-2xl sm:text-[28px] italic font-medium text-[#493746] pt-2 leading-relaxed text-balance'
                  : 'text-base sm:text-[18px] text-[#493746]/88 leading-relaxed'
              }
            >
              {line}
            </motion.p>
          );
        })}
      </div>

      <div className="mt-8 min-h-[58px] flex items-center justify-center">
        {showButton && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <RomanticButton onClick={onContinue}>
              {SITE_CONTENT.buildUp.buttonText}
            </RomanticButton>
          </motion.div>
        )}
      </div>
    </section>
  );
}
