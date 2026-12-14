import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Envelope } from '../components/Envelope.tsx';
import { RomanticButton } from '../components/Button.tsx';
import { SITE_CONTENT } from '../data/content.ts';

interface WelcomeProps {
  onOpenSurprise: () => void;
}

export function Welcome({ onOpenSurprise }: WelcomeProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isOpening, setIsOpening] = useState(false);

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    window.setTimeout(() => {
      onOpenSurprise();
    }, prefersReducedMotion ? 120 : 950);
  };

  return (
    <section className="relative z-10 w-full max-w-2xl mx-auto px-5 py-8 sm:py-12 flex flex-col items-center text-center">
      {/* Delicate corner botanical SVG ornaments */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center"
      >
        <p className="text-[11px] sm:text-xs font-medium tracking-[0.22em] text-[#8B6F68] uppercase">
          {SITE_CONTENT.welcome.kicker}
        </p>

        <h1 className="mt-3 font-display text-4xl sm:text-5xl md:text-[54px] font-semibold text-[#493746] leading-tight text-balance">
          {SITE_CONTENT.welcome.heading}
        </h1>

        <p className="mt-4 max-w-md text-[15px] sm:text-base text-[#8A7477] leading-relaxed">
          {SITE_CONTENT.welcome.supportingText}
        </p>
      </motion.div>

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="mt-10 mb-8"
      >
        <Envelope
          sealText={SITE_CONTENT.welcome.envelopeSealText}
          isOpening={isOpening}
          onOpen={handleOpen}
        />
      </motion.div>

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.28 }}
        className="flex flex-col items-center gap-5"
      >
        <RomanticButton onClick={handleOpen} disabled={isOpening}>
          {isOpening ? 'Opening...' : SITE_CONTENT.welcome.buttonText}
        </RomanticButton>

        <p className="max-w-sm text-xs text-[#8A7477]/90 leading-relaxed font-sans">
          {SITE_CONTENT.privacyDisclosure}
        </p>
      </motion.div>
    </section>
  );
}
