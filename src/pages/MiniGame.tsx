import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Car, Coffee, Heart, Moon, Music, Phone, Smile, Sparkles, Sun, Video } from 'lucide-react';
import { RomanticButton } from '../components/Button.tsx';
import {
  SITE_CONTENT,
  type ThisOrThatOption,
  type ThisOrThatRound,
} from '../data/content.ts';

interface MiniGameProps {
  onAnswerSelected: (
    round: ThisOrThatRound,
    roundIndex: number,
    option: ThisOrThatOption,
  ) => void;
  onCompleteGame: () => void;
}

function RoundIcon({ icon }: { icon: ThisOrThatOption['icon'] }) {
  const cls = 'w-5 h-5 text-[#D98598]';
  switch (icon) {
    case 'moon':
      return <Moon className={cls} aria-hidden="true" />;
    case 'sun':
      return <Sun className={cls} aria-hidden="true" />;
    case 'coffee':
      return <Coffee className={cls} aria-hidden="true" />;
    case 'car':
      return <Car className={cls} aria-hidden="true" />;
    case 'spark':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'smile':
      return <Smile className={cls} aria-hidden="true" />;
    case 'music':
      return <Music className={cls} aria-hidden="true" />;
    case 'heart':
      return <Heart className={cls} aria-hidden="true" />;
    case 'phone':
      return <Phone className={cls} aria-hidden="true" />;
    case 'video':
      return <Video className={cls} aria-hidden="true" />;
  }
}

export function MiniGame({ onAnswerSelected, onCompleteGame }: MiniGameProps) {
  const prefersReducedMotion = useReducedMotion();
  const rounds = SITE_CONTENT.miniGame.rounds;

  const [roundIndex, setRoundIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<ThisOrThatOption | null>(null);
  const [finished, setFinished] = useState(false);

  const currentRound = rounds[roundIndex];

  const handleSelectOption = (option: ThisOrThatOption) => {
    if (selectedOption) return;
    setSelectedOption(option);
    onAnswerSelected(currentRound, roundIndex + 1, option);
  };

  const handleNextRound = () => {
    if (roundIndex + 1 < rounds.length) {
      setSelectedOption(null);
      setRoundIndex((prev) => prev + 1);
    } else {
      setFinished(true);
    }
  };

  return (
    <section className="relative z-10 w-full max-w-2xl mx-auto px-5 py-6 sm:py-10">
      <div className="text-center mb-7">
        <p className="text-xs font-medium tracking-[0.18em] text-[#A99ACB] uppercase">
          Romantic This or That
        </p>
        <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#493746] text-balance">
          {SITE_CONTENT.miniGame.title}
        </h2>
        <p className="mt-2 text-sm text-[#8A7477]">
          {SITE_CONTENT.miniGame.subtitle}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!finished ? (
          <motion.div
            key={currentRound.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="stationery-card rounded-3xl p-6 sm:p-8"
          >
            <div className="flex items-center justify-between text-xs text-[#8A7477] mb-3">
              <span className="tabular-nums font-medium">
                Round {roundIndex + 1} of {rounds.length}
              </span>
              <span className="font-hand text-lg text-[#D98598]">
                this or that ♡
              </span>
            </div>

            <h3 className="font-display text-2xl sm:text-[28px] font-medium text-[#493746] leading-snug text-center text-balance">
              {currentRound.prompt}
            </h3>

            {/* Side-by-side This or That cards */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 relative">
              {[currentRound.left, currentRound.right].map((option) => {
                const isSelected = selectedOption?.id === option.id;
                const isDimmed = Boolean(selectedOption && !isSelected);

                return (
                  <motion.button
                    key={option.id}
                    type="button"
                    disabled={Boolean(selectedOption)}
                    onClick={() => handleSelectOption(option)}
                    whileHover={
                      prefersReducedMotion || selectedOption
                        ? undefined
                        : { y: -3 }
                    }
                    whileTap={
                      prefersReducedMotion || selectedOption
                        ? undefined
                        : { scale: 0.98 }
                    }
                    className={`min-h-[126px] text-left p-5 rounded-2xl border transition-all flex flex-col justify-between cursor-pointer disabled:cursor-default ${
                      isSelected
                        ? 'bg-[#FCE8EC] border-[#D98598] shadow-[0_12px_26px_-16px_rgba(217,133,152,0.55)]'
                        : isDimmed
                          ? 'bg-[#FFF9F3]/60 border-[#D98598]/15 opacity-60'
                          : 'bg-[#FFF9F3] border-[#D98598]/25 hover:bg-[#FCE8EC]/45 hover:border-[#D98598]/55'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-9 h-9 rounded-full bg-white border border-[#D98598]/22 flex items-center justify-center shrink-0">
                        <RoundIcon icon={option.icon} />
                      </span>
                      {isSelected && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="text-sm font-semibold text-[#D98598]"
                        >
                          Picked ♡
                        </motion.span>
                      )}
                    </div>

                    <div className="mt-4">
                      <p className="font-display text-lg font-semibold text-[#493746]">
                        {option.label}
                      </p>
                      <p className="mt-1 text-xs text-[#8A7477] leading-relaxed">
                        {option.subtitle}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {selectedOption && (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32 }}
                className="mt-6 pt-5 border-t border-[#D98598]/18 flex flex-col items-center text-center gap-4"
              >
                <p className="font-hand text-2xl text-[#8B6F68] leading-snug">
                  “{selectedOption.reaction}”
                </p>
                <RomanticButton onClick={handleNextRound} variant="blush">
                  {roundIndex + 1 < rounds.length ? 'Next round →' : 'See our result ♡'}
                </RomanticButton>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="minigame-result"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="stationery-card rounded-3xl p-8 sm:p-10 text-center"
          >
            <div className="w-14 h-14 mx-auto rounded-full bg-[#FCE8EC] border border-[#F2B8C6] flex items-center justify-center mb-5">
              <Heart className="w-6 h-6 text-[#D98598] fill-[#D98598]" aria-hidden="true" />
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#493746] text-balance">
              {SITE_CONTENT.miniGame.resultTitle}
            </h3>
            <p className="mt-3 font-hand text-2xl text-[#8B6F68]">
              {SITE_CONTENT.miniGame.resultSubtitle}
            </p>
            <div className="mt-8">
              <RomanticButton onClick={onCompleteGame}>
                {SITE_CONTENT.miniGame.buttonText}
              </RomanticButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
