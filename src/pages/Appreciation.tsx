import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RomanticButton } from '../components/Button.tsx';
import { ScrapbookCard } from '../components/ScrapbookCard.tsx';
import { SITE_CONTENT, type AppreciationCardItem } from '../data/content.ts';

interface AppreciationProps {
  onCardOpened: (card: AppreciationCardItem, totalOpened: number) => void;
  onAllExplored: () => void;
  onContinue: () => void;
}

export function Appreciation({
  onCardOpened,
  onAllExplored,
  onContinue,
}: AppreciationProps) {
  const prefersReducedMotion = useReducedMotion();
  const [openedIds, setOpenedIds] = useState<string[]>([]);

  const cards = SITE_CONTENT.appreciation.cards;
  const allExplored = openedIds.length === cards.length;

  const handleRevealCard = (card: AppreciationCardItem) => {
    if (openedIds.includes(card.id)) return;
    const next = [...openedIds, card.id];
    setOpenedIds(next);
    onCardOpened(card, next.length);
    if (next.length === cards.length) {
      onAllExplored();
    }
  };

  const handleRevealAll = () => {
    const remaining = cards.filter((c) => !openedIds.includes(c.id));
    if (remaining.length === 0) return;
    const next = cards.map((c) => c.id);
    setOpenedIds(next);
    remaining.forEach((card, idx) => {
      onCardOpened(card, openedIds.length + idx + 1);
    });
    onAllExplored();
  };

  return (
    <section className="relative z-10 w-full max-w-4xl mx-auto px-5 py-6 sm:py-10">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-xl mx-auto"
      >
        <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#493746] text-balance">
          {SITE_CONTENT.appreciation.heading}
        </h2>
        <p className="mt-2.5 text-sm sm:text-[15px] text-[#8A7477]">
          {SITE_CONTENT.appreciation.subtitle}
          <span className="mx-2" aria-hidden="true">·</span>
          <span className="tabular-nums font-medium text-[#D98598]">
            {openedIds.length}/{cards.length} unfolded
          </span>
        </p>
      </motion.div>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-5">
        {cards.map((card, index) => {
          const spanClass =
            index < 3
              ? 'lg:col-span-2'
              : index === 3
                ? 'lg:col-span-3'
                : 'sm:col-span-2 lg:col-span-3';
          return (
            <div key={card.id} className={spanClass}>
              <ScrapbookCard
                card={card}
                index={index}
                isOpen={openedIds.includes(card.id)}
                onReveal={() => handleRevealCard(card)}
              />
            </div>
          );
        })}
      </div>

      {/* Bottom Reveal / Helper */}
      <div className="mt-9 flex flex-col items-center text-center min-h-[96px] justify-center">
        {allExplored ? (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col items-center gap-4"
          >
            <p className="font-hand text-2xl sm:text-[26px] text-[#8B6F68]">
              {SITE_CONTENT.appreciation.completionLine}
            </p>
            <RomanticButton onClick={onContinue}>
              {SITE_CONTENT.appreciation.buttonText}
            </RomanticButton>
          </motion.div>
        ) : (
          openedIds.length >= 1 && (
            <button
              type="button"
              onClick={handleRevealAll}
              className="text-xs font-medium text-[#8A7477] hover:text-[#493746] underline underline-offset-4 py-2 px-3 cursor-pointer"
            >
              Unfold remaining notes
            </button>
          )
        )}
      </div>
    </section>
  );
}
