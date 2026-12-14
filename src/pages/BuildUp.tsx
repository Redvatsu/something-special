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
        }, i * 1150),
      );
    }

    timers.push(
      window.setTimeout(() => {
        setShowButton(true);
      }, lines.length * 1150 + 350),
    );

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [lines.length, prefersReducedMotion]);

  return (
    <section className="relative z-10 w-full max-w-3xl mx-auto px-5 py-6 sm:py-10 flex flex-col items-center text-center">
      {/* Storybook illustration of two bears sitting under stars */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[340px] sm:max-w-[400px]"
      >
        <StoryImage
          src={SITE_CONTENT.illustrations.bearsStargazing}
          alt="Two cute pastel storybook bears sitting together under a twilight sky"
          aspectClass="aspect-[4/3]"
        />
      </motion.div>

      {/* Sequential gentle prose lines */}
      <div className="mt-8 space-y-4 max-w-lg min-h-[210px] flex flex-col justify-start">
        {lines.map((line, index) => {
          const isVisible = index < visibleCount;
          const isLastLine = index === lines.length - 1;
          return (
            <motion.p
              key={index}
              initial={false}
              animate={{
                opacity: isVisible ? 1 : 0,
                y: isVisible ? 0 : 10,
              }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className={
                isLastLine
                  ? 'font-display text-xl sm:text-2xl italic font-medium text-[#493746] pt-2 leading-relaxed text-balance'
                  : 'text-base sm:text-lg text-[#493746]/85 leading-relaxed'
              }
            >
              {line}
            </motion.p>
          );
        })}
      </div>

      <div className="mt-7 min-h-[56px] flex items-center justify-center">
        {showButton && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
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
