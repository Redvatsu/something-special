import { motion, useReducedMotion } from 'motion/react';
import type { AppreciationCardItem } from '../data/content.ts';

interface ScrapbookCardProps {
  card: AppreciationCardItem;
  isOpen: boolean;
  onReveal: () => void;
  index: number;
}

function CardDoodle({ doodle }: { doodle: AppreciationCardItem['doodle'] }) {
  switch (doodle) {
    case 'smile':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="12" fill="#FCE8EC" stroke="#D98598" strokeWidth="1.5" />
          <circle cx="12" cy="13.5" r="1.3" fill="#493746" />
          <circle cx="20" cy="13.5" r="1.3" fill="#493746" />
          <path d="M11.5 18.5C13 21 19 21 20.5 18.5" stroke="#D98598" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'coffee':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M8 13H21V20C21 23 18.5 25 14.5 25C10.5 25 8 23 8 20V13Z" fill="#EEE8FA" stroke="#A99ACB" strokeWidth="1.5" />
          <path d="M21 15H23.5C24.8 15 25.5 16 25.5 17.2C25.5 18.5 24.8 19.5 23.5 19.5H21" stroke="#A99ACB" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M12.5 9C12.5 7.5 14 7 14 5.5" stroke="#D98598" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M16.5 9C16.5 7.5 18 7 18 5.5" stroke="#D98598" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'spark':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 5L18.4 13.6L27 16L18.4 18.4L16 27L13.6 18.4L5 16L13.6 13.6L16 5Z" fill="#FCE8EC" stroke="#D98598" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 'chat':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 10C6 7.8 7.8 6 10 6H22C24.2 6 26 7.8 26 10V18C26 20.2 24.2 22 22 22H13L8 26V22H10C7.8 22 6 20.2 6 18V10Z" fill="#EEE8FA" stroke="#A99ACB" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M16 11.8C16.9 10.6 18.8 10.8 19.2 12.3C19.6 13.8 17.4 15.5 16 16.8C14.6 15.5 12.4 13.8 12.8 12.3C13.2 10.8 15.1 10.6 16 11.8Z" fill="#D98598" />
        </svg>
      );
    case 'heart':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 26C16 26 6 19.6 6 12.4C6 9.3 8.4 7 11.3 7C13.2 7 14.9 8 16 9.6C17.1 8 18.8 7 20.7 7C23.6 7 26 9.3 26 12.4C26 19.6 16 26 16 26Z" fill="#F2B8C6" stroke="#D98598" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function ScrapbookCard({ card, isOpen, onReveal, index }: ScrapbookCardProps) {
  const prefersReducedMotion = useReducedMotion();

  const surfaceStyles: Record<AppreciationCardItem['styleVariant'], string> = {
    taped: isOpen
      ? 'bg-white border-[#D98598]/40 rounded-2xl'
      : 'bg-[#FFFDFB] border-[#D98598]/22 rounded-2xl',
    stamped: isOpen
      ? 'bg-[#FFF9F3] border-[#A99ACB]/45 rounded-xl border-dashed'
      : 'bg-[#FFF9F3] border-[#A99ACB]/30 rounded-xl border-dashed',
    lined: isOpen
      ? 'bg-white border-[#D98598]/35 rounded-2xl'
      : 'bg-[#FFFDFB] border-[#D98598]/22 rounded-2xl',
    polaroid: isOpen
      ? 'bg-white border-[#F2B8C6] rounded-xl pb-7'
      : 'bg-white border-[#D98598]/25 rounded-xl pb-7',
    keepsake: isOpen
      ? 'bg-[#FCE8EC]/45 border-[#D98598]/45 rounded-3xl'
      : 'bg-[#FCE8EC]/25 border-[#D98598]/25 rounded-3xl',
  };

  return (
    <motion.button
      type="button"
      onClick={onReveal}
      aria-expanded={isOpen}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      whileHover={prefersReducedMotion ? undefined : { y: -4, rotate: 0 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
      className={`group relative w-full text-left p-5 sm:p-6 border transition-all cursor-pointer shadow-[0_12px_28px_-18px_rgba(73,55,70,0.2)] hover:border-[#D98598]/55 ${
        card.tiltClass
      } ${surfaceStyles[card.styleVariant]}`}
    >
      {/* Distinct scrapbook corner/top motif */}
      {card.styleVariant === 'taped' && (
        <span
          aria-hidden="true"
          className="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-5 rounded-sm -rotate-2 opacity-85"
        />
      )}
      {card.styleVariant === 'stamped' && (
        <span
          aria-hidden="true"
          className="absolute top-3 right-3 w-7 h-8 border border-dashed border-[#A99ACB]/50 bg-[#EEE8FA]/60 rounded-sm flex items-center justify-center text-[10px] text-[#8B6F68]"
        >
          ♡
        </span>
      )}
      {card.styleVariant === 'polaroid' && (
        <span
          aria-hidden="true"
          className="washi-tape absolute -top-2.5 left-6 w-12 h-4 rounded-sm -rotate-6 opacity-80"
        />
      )}

      <div className="flex items-start justify-between gap-3 pt-1">
        <div>
          <span className="font-hand text-base text-[#8A7477] block leading-none mb-1">
            {card.noteLabel}
          </span>
          <h3 className="font-display text-xl sm:text-[22px] font-semibold text-[#493746]">
            {card.title}
          </h3>
        </div>
        {card.styleVariant !== 'stamped' && (
          <div className="shrink-0 mt-0.5">
            <CardDoodle doodle={card.doodle} />
          </div>
        )}
      </div>

      <div
        className={`mt-4 min-h-[60px] flex flex-col justify-center ${
          card.styleVariant === 'lined'
            ? 'bg-[linear-gradient(transparent_27px,rgba(217,133,152,0.14)_28px)] bg-[length:100%_28px] pt-1'
            : ''
        }`}
      >
        {isOpen ? (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-2"
          >
            <p className="text-[15px] leading-relaxed text-[#493746]/90">
              {card.message}
            </p>
            {card.personalNote && (
              <p className="font-hand text-lg text-[#D98598] leading-snug">
                {card.personalNote}
              </p>
            )}
          </motion.div>
        ) : (
          <div className="w-full py-2.5 px-3.5 rounded-xl bg-[#FCE8EC]/55 border border-dashed border-[#D98598]/35 flex items-center justify-between">
            <span className="font-hand text-lg text-[#8B6F68]">
              Tap to unfold this note...
            </span>
            <span className="text-xs font-medium text-[#D98598]">♡</span>
          </div>
        )}
      </div>
    </motion.button>
  );
}
