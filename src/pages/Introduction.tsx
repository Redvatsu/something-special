import { useState, type MouseEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RomanticButton } from '../components/Button.tsx';
import { StoryImage } from '../components/StoryImage.tsx';
import { SITE_CONTENT } from '../data/content.ts';

interface IntroductionProps {
  onContinue: () => void;
}

export function Introduction({ onContinue }: IntroductionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x: nx * 14, y: ny * 14 });
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      className="relative z-10 w-full max-w-4xl mx-auto px-5 py-6 sm:py-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left/Top Scrapbook Polaroid Accent */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, x: -16, rotate: -2 }}
          animate={{ opacity: 1, x: 0, rotate: -2 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          style={
            prefersReducedMotion
              ? undefined
              : { transform: `translate3d(${offset.x * -0.5}px, ${offset.y * -0.5}px, 0) rotate(-2deg)` }
          }
          className="lg:col-span-5 relative max-w-[280px] sm:max-w-[320px] lg:max-w-none mx-auto w-full"
        >
          <span
            aria-hidden="true"
            className="washi-tape absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 rounded-sm rotate-1 z-20"
          />
          <div className="bg-white p-3.5 pb-7 rounded-2xl border border-[#D98598]/25 shadow-[0_18px_38px_-20px_rgba(73,55,70,0.22)]">
            <StoryImage
              src={SITE_CONTENT.illustrations.pressedFlowers}
              alt="Pressed pastel wildflowers on cream paper"
              aspectClass="aspect-square"
            />
            <p className="mt-3 text-center font-hand text-xl text-[#8B6F68]">
              made with a lot of thought ♡
            </p>
          </div>
        </motion.div>

        {/* Right/Main Handwritten Letter Sheet */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 relative stationery-card rounded-3xl p-6 sm:p-9"
        >
          {/* Subtle decorative sticker reacting to pointer */}
          <div
            aria-hidden="true"
            style={
              prefersReducedMotion
                ? undefined
                : { transform: `translate3d(${offset.x * 0.7}px, ${offset.y * 0.7}px, 0)` }
            }
            className="hidden sm:flex absolute -top-4 -right-3 w-12 h-12 rounded-full bg-[#EEE8FA] border border-[#A99ACB]/35 items-center justify-center shadow-sm transition-transform duration-150"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="#D98598">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#493746] leading-snug text-balance">
            {SITE_CONTENT.introduction.heading}
          </h2>

          <div className="mt-5 space-y-4 text-[15px] sm:text-base text-[#493746]/88 leading-relaxed">
            {SITE_CONTENT.introduction.paragraphs.map((line, i) => (
              <motion.p
                key={i}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.16 + i * 0.08 }}
              >
                {line}
              </motion.p>
            ))}
          </div>

          <p className="mt-6 font-hand text-2xl text-[#D98598] -rotate-1 inline-block">
            {SITE_CONTENT.introduction.handwrittenNote}
          </p>

          <div className="mt-8 flex justify-start">
            <RomanticButton onClick={onContinue}>
              {SITE_CONTENT.introduction.buttonText}
            </RomanticButton>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
