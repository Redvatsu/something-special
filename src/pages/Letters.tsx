import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { RomanticButton } from '../components/Button.tsx';
import { LetterEnvelope } from '../components/LetterEnvelope.tsx';
import { SITE_CONTENT, type LetterItem } from '../data/content.ts';

interface LettersProps {
  onLetterOpened: (letter: LetterItem, totalOpened: number) => void;
  onAllLettersOpened: () => void;
  onContinue: () => void;
}

export function Letters({
  onLetterOpened,
  onAllLettersOpened,
  onContinue,
}: LettersProps) {
  const prefersReducedMotion = useReducedMotion();
  const letters = SITE_CONTENT.letters.items;

  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const [activeLetterId, setActiveLetterId] = useState<string | null>(null);

  const activeLetter = letters.find((l) => l.id === activeLetterId) ?? null;
  const allOpened = openedIds.length === letters.length;

  const handleOpenLetter = (letter: LetterItem) => {
    setActiveLetterId(letter.id);
    if (!openedIds.includes(letter.id)) {
      const next = [...openedIds, letter.id];
      setOpenedIds(next);
      onLetterOpened(letter, next.length);
      if (next.length === letters.length) {
        onAllLettersOpened();
      }
    }
  };

  return (
    <section className="relative z-10 w-full max-w-4xl mx-auto px-5 py-6 sm:py-10">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-xl mx-auto"
      >
        <p className="text-xs font-medium tracking-[0.18em] text-[#D98598] uppercase">
          Keep These Close
        </p>
        <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#493746] text-balance">
          {SITE_CONTENT.letters.heading}
        </h2>
        <p className="mt-2.5 text-sm sm:text-[15px] text-[#8A7477]">
          {SITE_CONTENT.letters.subtitle}
          <span className="mx-2" aria-hidden="true">·</span>
          <span className="tabular-nums font-medium text-[#D98598]">
            {openedIds.length}/{letters.length} opened
          </span>
        </p>
      </motion.div>

      {/* Three Illustrated Envelopes */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
        {letters.map((letter, idx) => (
          <LetterEnvelope
            key={letter.id}
            letter={letter}
            index={idx}
            isOpened={openedIds.includes(letter.id)}
            isActive={activeLetterId === letter.id}
            onClick={() => handleOpenLetter(letter)}
          />
        ))}
      </div>

      {/* Unfolded Handwritten Letter Sheet */}
      <AnimatePresence mode="wait">
        {activeLetter && (
          <motion.article
            key={activeLetter.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 max-w-2xl mx-auto relative bg-[#FFFDF9] rounded-3xl border border-[#D98598]/35 p-6 sm:p-9 shadow-[0_18px_44px_-22px_rgba(73,55,70,0.24)]"
          >
            <span
              aria-hidden="true"
              className="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-24 h-5 rounded-sm rotate-1"
            />
            <div className="flex items-center justify-between gap-4 border-b border-[#D98598]/15 pb-3 mb-5">
              <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#8B6F68]">
                {activeLetter.prompt}
              </span>
              <button
                type="button"
                onClick={() => setActiveLetterId(null)}
                className="text-xs font-medium text-[#8A7477] hover:text-[#493746] py-1 px-2 cursor-pointer"
              >
                Fold letter
              </button>
            </div>

            <p className="font-hand text-2xl sm:text-[26px] text-[#493746]">
              {activeLetter.salutation}
            </p>

            <div className="mt-4 space-y-3.5 font-hand text-[22px] sm:text-[24px] text-[#493746]/90 leading-snug">
              {activeLetter.body.map((paragraph, pIdx) => (
                <p key={pIdx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-[#D98598]/12 flex flex-col items-end text-right">
              <p className="font-hand text-xl text-[#8B6F68]">
                {activeLetter.signOff}
              </p>
              <p className="font-display text-lg italic font-semibold text-[#D98598] mt-0.5">
                {SITE_CONTENT.creatorName} ♡
              </p>
              <p className="mt-2 font-hand text-lg text-[#8A7477]">
                {activeLetter.postscript}
              </p>
            </div>
          </motion.article>
        )}
      </AnimatePresence>

      {/* Bottom Progression */}
      <div className="mt-9 min-h-[84px] flex flex-col items-center justify-center text-center">
        {allOpened ? (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col items-center gap-4"
          >
            <p className="font-hand text-2xl sm:text-[26px] text-[#8B6F68]">
              {SITE_CONTENT.letters.completionLine}
            </p>
            <RomanticButton onClick={onContinue}>
              {SITE_CONTENT.letters.buttonText}
            </RomanticButton>
          </motion.div>
        ) : (
          openedIds.length >= 1 && (
            <p className="text-xs text-[#8A7477]">
              Open the remaining {letters.length - openedIds.length}{' '}
              {letters.length - openedIds.length === 1 ? 'envelope' : 'envelopes'} above to continue ♡
            </p>
          )
        )}
      </div>
    </section>
  );
}
