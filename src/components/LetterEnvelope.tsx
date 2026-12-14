import { motion, useReducedMotion } from 'motion/react';
import type { LetterItem } from '../data/content.ts';

interface LetterEnvelopeProps {
  letter: LetterItem;
  isOpened: boolean;
  isActive: boolean;
  onClick: () => void;
  index: number;
}

export function LetterEnvelope({
  letter,
  isOpened,
  isActive,
  onClick,
  index,
}: LetterEnvelopeProps) {
  const prefersReducedMotion = useReducedMotion();

  const sealFill =
    letter.sealColor === 'lavender'
      ? '#A99ACB'
      : letter.sealColor === 'blush'
        ? '#F2B8C6'
        : '#D98598';

  const flapFill =
    letter.sealColor === 'lavender'
      ? '#EEE8FA'
      : '#FCE8EC';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-expanded={isActive}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.09, ease: [0.16, 1, 0.3, 1] }}
      whileHover={prefersReducedMotion ? undefined : { y: -5 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
      className={`group relative w-full text-center flex flex-col items-center p-5 rounded-3xl border transition-all cursor-pointer ${
        isActive
          ? 'bg-white border-[#D98598] shadow-[0_18px_36px_-18px_rgba(217,133,152,0.45)]'
          : isOpened
            ? 'bg-white/95 border-[#D98598]/35 shadow-sm'
            : 'bg-[#FFFDFB] border-[#D98598]/22 hover:border-[#D98598]/50 shadow-[0_10px_24px_-18px_rgba(73,55,70,0.18)]'
      }`}
    >
      {/* Illustrated mini envelope */}
      <div className="relative w-full max-w-[180px] h-[116px] mx-auto mb-4">
        {/* Envelope back */}
        <div
          className="absolute inset-0 rounded-xl border border-[#D98598]/30 overflow-hidden"
          style={{ backgroundColor: flapFill }}
        />

        {/* Peeking letter card when opened or active */}
        <motion.div
          animate={{ y: isActive ? -18 : isOpened ? -8 : 6 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-x-3 top-2 bottom-3 rounded-lg bg-white border border-[#D98598]/25 flex items-start justify-center pt-2.5"
        >
          <span className="font-hand text-sm text-[#D98598]">for Deval ♡</span>
        </motion.div>

        {/* Front envelope pocket SVG */}
        <svg
          viewBox="0 0 180 116"
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
          preserveAspectRatio="none"
        >
          <path
            d="M0 10 Q0 0 10 0 L90 62 L0 106 Z"
            fill="#FFF9F3"
            stroke="#D98598"
            strokeOpacity="0.24"
          />
          <path
            d="M180 10 Q180 0 170 0 L90 62 L180 106 Z"
            fill="#FFF9F3"
            stroke="#D98598"
            strokeOpacity="0.24"
          />
          <path
            d="M0 106 L78 56 Q90 48 102 56 L180 106 Q180 116 170 116 L10 116 Q0 116 0 106 Z"
            fill="#FFFFFF"
            stroke="#D98598"
            strokeOpacity="0.3"
          />
        </svg>

        {/* Top Flap */}
        <motion.div
          style={{ transformOrigin: 'top center' }}
          animate={{ scaleY: isActive || isOpened ? -0.78 : 1 }}
          transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className={`absolute inset-x-0 top-0 h-[68px] pointer-events-none ${
            isActive || isOpened ? 'z-0' : 'z-20'
          }`}
        >
          <svg viewBox="0 0 180 68" className="w-full h-full" preserveAspectRatio="none">
            <path
              d="M0 10 Q0 0 10 0 L170 0 Q180 0 180 10 L98 63 Q90 68 82 63 Z"
              fill={flapFill}
              stroke="#D98598"
              strokeOpacity="0.32"
            />
          </svg>
        </motion.div>

        {/* Wax seal */}
        <div
          style={{ backgroundColor: sealFill }}
          className="absolute left-1/2 top-[55%] -translate-x-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full border-2 border-white shadow-sm flex items-center justify-center"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
      </div>

      <h3 className="font-display text-lg font-semibold text-[#493746] leading-snug text-balance">
        {letter.prompt}
      </h3>

      <span className="mt-2 font-hand text-lg text-[#8B6F68]">
        {isActive ? 'Reading now ♡' : isOpened ? 'Opened ✓ (tap to re-read)' : 'Tap to open ✉️'}
      </span>
    </motion.button>
  );
}
