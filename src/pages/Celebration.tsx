import { motion, useReducedMotion } from 'motion/react';
import { RomanticButton } from '../components/Button.tsx';
import { ConfettiBurst } from '../components/ConfettiBurst.tsx';
import { StoryImage } from '../components/StoryImage.tsx';
import { SITE_CONTENT } from '../data/content.ts';

interface CelebrationProps {
  selectedResponse: string | null;
  onReplay: () => void;
}

export function Celebration({ selectedResponse, onReplay }: CelebrationProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative z-10 w-full max-w-2xl mx-auto px-5 py-6 sm:py-10 flex flex-col items-center text-center">
      <ConfettiBurst />

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full stationery-card rounded-[28px] px-6 py-9 sm:px-10 sm:py-12 flex flex-col items-center"
      >
        <p className="text-xs sm:text-sm font-medium tracking-[0.16em] text-[#D98598] uppercase">
          {SITE_CONTENT.celebration.secondHeading}
        </p>

        <h2 className="mt-3 font-display text-2xl sm:text-4xl font-semibold text-[#493746] leading-tight text-balance">
          {SITE_CONTENT.celebration.mainHeading}
        </h2>

        <div className="mt-6 w-full max-w-[230px] sm:max-w-[260px]">
          <StoryImage
            src={SITE_CONTENT.illustrations.bearsHugging}
            alt="Two adorable pastel teddy bears sharing a warm hug"
            aspectClass="aspect-square"
          />
        </div>

        <p className="mt-6 font-display text-2xl sm:text-3xl italic font-semibold text-[#D98598]">
          {SITE_CONTENT.celebration.coupleNames}
        </p>

        {selectedResponse && (
          <p className="mt-2 text-xs text-[#8A7477]">
            Your answer: <span className="font-medium text-[#493746]">{selectedResponse}</span>
          </p>
        )}

        <p className="mt-4 max-w-md text-[15px] sm:text-base text-[#493746]/85 leading-relaxed">
          {SITE_CONTENT.celebration.supportingText}
        </p>

        <p className="mt-5 font-hand text-2xl sm:text-[26px] text-[#8B6F68]">
          {SITE_CONTENT.celebration.finalHandwritten}
        </p>

        <div className="mt-8">
          <RomanticButton onClick={onReplay} variant="secondary">
            {SITE_CONTENT.celebration.replayButton}
          </RomanticButton>
        </div>
      </motion.div>
    </section>
  );
}
