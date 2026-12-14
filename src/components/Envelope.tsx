import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface EnvelopeProps {
  sealText: string;
  isOpening: boolean;
  onOpen: () => void;
}

export function Envelope({ sealText, isOpening, onOpen }: EnvelopeProps) {
  const prefersReducedMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Rising hearts burst when opened */}
      {isOpening &&
        !prefersReducedMotion &&
        [
          { x: -38, delay: 0.05, size: 16 },
          { x: 0, delay: 0.12, size: 20 },
          { x: 42, delay: 0.18, size: 15 },
          { x: -18, delay: 0.25, size: 13 },
          { x: 24, delay: 0.3, size: 14 },
        ].map((h, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10, x: h.x, scale: 0.6 }}
            animate={{ opacity: [0, 1, 0], y: -115, scale: 1.15 }}
            transition={{ duration: 1.05, delay: h.delay, ease: 'easeOut' }}
            className="pointer-events-none absolute top-4 z-30"
          >
            <svg width={h.size} height={h.size} viewBox="0 0 24 24" fill="#D98598">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </motion.div>
        ))}

      <motion.button
        type="button"
        onClick={onOpen}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label="Open love letter envelope"
        animate={
          prefersReducedMotion
            ? undefined
            : isOpening
              ? { y: -4, scale: 1.03 }
              : hovered
                ? { y: -6, rotate: -1 }
                : { y: [0, -5, 0] }
        }
        transition={
          isOpening || hovered
            ? { duration: 0.28, ease: [0.16, 1, 0.3, 1] }
            : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
        }
        className="relative w-[280px] sm:w-[320px] h-[196px] sm:h-[218px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D98598] rounded-2xl"
      >
        {/* Soft shadow underneath */}
        <div className="absolute -bottom-3 inset-x-6 h-5 rounded-full bg-[#493746]/10 blur-md" />

        {/* Envelope back base */}
        <div className="absolute inset-0 rounded-2xl bg-[#FCE8EC] border border-[#D98598]/35 shadow-[0_18px_36px_-18px_rgba(73,55,70,0.28)] overflow-hidden" />

        {/* Emerging cream letter card */}
        <motion.div
          initial={{ y: 12, opacity: 0.92 }}
          animate={
            isOpening
              ? { y: -58, opacity: 1 }
              : hovered
                ? { y: -6, opacity: 0.98 }
                : { y: 10, opacity: 0.92 }
          }
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-x-4 top-3 bottom-4 rounded-xl bg-white border border-[#D98598]/25 shadow-sm flex flex-col items-center justify-start pt-5 px-4 z-10"
        >
          <span className="font-hand text-xl text-[#D98598]">{sealText} ♡</span>
          <div className="mt-2.5 w-24 h-1 rounded-full bg-[#FCE8EC]" />
          <div className="mt-1.5 w-16 h-1 rounded-full bg-[#EEE8FA]" />
        </motion.div>

        {/* Left & right & bottom pocket SVG */}
        <svg
          viewBox="0 0 320 218"
          className="absolute inset-0 w-full h-full z-20 pointer-events-none"
          preserveAspectRatio="none"
        >
          {/* Left fold */}
          <path
            d="M0 16 Q0 0 16 0 L160 116 L0 202 Z"
            fill="#FFF9F3"
            stroke="#D98598"
            strokeOpacity="0.22"
          />
          {/* Right fold */}
          <path
            d="M320 16 Q320 0 304 0 L160 116 L320 202 Z"
            fill="#FFF9F3"
            stroke="#D98598"
            strokeOpacity="0.22"
          />
          {/* Bottom fold */}
          <path
            d="M0 202 L145 105 Q160 95 175 105 L320 202 Q320 218 304 218 L16 218 Q0 218 0 202 Z"
            fill="#FFFFFF"
            stroke="#D98598"
            strokeOpacity="0.28"
          />
        </svg>

        {/* Animated Top Flap */}
        <motion.div
          style={{ transformOrigin: 'top center' }}
          animate={
            isOpening
              ? { scaleY: -0.95, y: -1 }
              : hovered
                ? { scaleY: 0.92 }
                : { scaleY: 1 }
          }
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className={`absolute inset-x-0 top-0 h-[126px] pointer-events-none ${
            isOpening ? 'z-0' : 'z-30'
          }`}
        >
          <svg viewBox="0 0 320 126" className="w-full h-full" preserveAspectRatio="none">
            <path
              d="M0 16 Q0 0 16 0 L304 0 Q320 0 320 16 L172 118 Q160 126 148 118 Z"
              fill="#FCE8EC"
              stroke="#D98598"
              strokeOpacity="0.32"
            />
          </svg>
        </motion.div>

        {/* Wax Heart Seal */}
        <motion.div
          animate={
            isOpening
              ? { scale: 0, opacity: 0 }
              : { scale: hovered ? 1.08 : 1, opacity: 1 }
          }
          transition={{ duration: 0.25 }}
          className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-40 w-12 h-12 rounded-full bg-[#D98598] shadow-[0_6px_14px_-4px_rgba(217,133,152,0.7)] border-2 border-white/80 flex items-center justify-center"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </motion.div>
      </motion.button>
    </div>
  );
}
