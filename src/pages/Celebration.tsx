import { motion, useReducedMotion } from 'motion/react';
import { RomanticButton } from '../components/Button.tsx';
import { ConfettiBurst } from '../components/ConfettiBurst.tsx';
import { StoryImage } from '../components/StoryImage.tsx';
import { SITE_CONTENT } from '../data/content.ts';

interface CelebrationProps {
  selectedResponse: string | null;
  selectedAdventure: string | null;
  onReplay: () => void;
}

export function Celebration({
  selectedResponse,
  selectedAdventure,
  onReplay,
}: CelebrationProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative z-10 w-full max-w-2xl mx-auto px-5 py-6 sm:py-10 flex flex-col items-center text-center">
      <ConfettiBurst />

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="w-full stationery-card rounded-[30px] px-6 py-10 sm:px-11 sm:py-13 flex flex-col items-center"
      >
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="text-xs sm:text-sm font-medium tracking-[0.18em] text-[#D98598] uppercase"
        >
          {SITE_CONTENT.celebration.secondHeading}
        </motion.p>

        <motion.h2
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.2 }}
          className="mt-3 font-display text-2xl sm:text-4xl font-semibold text-[#493746] leading-tight text-balance"
        >
          {SITE_CONTENT.celebration.mainHeading}
        </motion.h2>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-6 w-full max-w-[235px] sm:max-w-[265px]"
        >
          <StoryImage
            src={SITE_CONTENT.illustrations.bearsHugging}
            alt="Two adorable pastel teddy bears sharing a warm hug"
            aspectClass="aspect-square"
          />
        </motion.div>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.42 }}
          className="mt-6 font-display text-2xl sm:text-3xl italic font-semibold text-[#D98598]"
        >
          {SITE_CONTENT.celebration.coupleNames}
        </motion.p>

        {(selectedResponse || selectedAdventure) && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.52 }}
            className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-xs text-[#8A7477]"
          >
            {selectedResponse && (
              <span>
                Your answer: <span className="font-medium text-[#493746]">{selectedResponse}</span>
              </span>
            )}
            {selectedResponse && selectedAdventure && (
              <span aria-hidden="true">·</span>
            )}
            {selectedAdventure && (
              <span>
                First adventure: <span className="font-medium text-[#493746]">{selectedAdventure}</span>
              </span>
            )}
          </motion.div>
        )}

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-4 max-w-md text-[15px] sm:text-base text-[#493746]/85 leading-relaxed"
        >
          {SITE_CONTENT.celebration.supportingText}
        </motion.p>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="mt-5 font-hand text-2xl sm:text-[26px] text-[#8B6F68]"
        >
          {SITE_CONTENT.celebration.finalHandwritten}
        </motion.p>

        <div className="mt-8">
          <RomanticButton onClick={onReplay} variant="secondary">
            {SITE_CONTENT.celebration.replayButton}
          </RomanticButton>
        </div>
      </motion.div>
    </section>
  );
}
