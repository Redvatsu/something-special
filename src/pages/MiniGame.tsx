import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { RomanticButton } from '../components/Button.tsx';
import {
  SITE_CONTENT,
  type MiniGameOption,
  type MiniGameQuestion,
} from '../data/content.ts';

interface MiniGameProps {
  onAnswerSelected: (
    question: MiniGameQuestion,
    questionIndex: number,
    option: MiniGameOption,
  ) => void;
  onCompleteGame: () => void;
}

export function MiniGame({ onAnswerSelected, onCompleteGame }: MiniGameProps) {
  const prefersReducedMotion = useReducedMotion();
  const questions = SITE_CONTENT.miniGame.questions;

  const [stepIndex, setStepIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<MiniGameOption | null>(null);
  const [finished, setFinished] = useState(false);

  const currentQuestion = questions[stepIndex];

  const handleSelectOption = (option: MiniGameOption) => {
    if (selectedOption) return;
    setSelectedOption(option);
    onAnswerSelected(currentQuestion, stepIndex + 1, option);
  };

  const handleNextQuestion = () => {
    if (stepIndex + 1 < questions.length) {
      setSelectedOption(null);
      setStepIndex((prev) => prev + 1);
    } else {
      setFinished(true);
    }
  };

  return (
    <section className="relative z-10 w-full max-w-xl mx-auto px-5 py-6 sm:py-10">
      <div className="text-center mb-7">
        <p className="text-xs font-medium tracking-[0.18em] text-[#A99ACB] uppercase">
          A Tiny Quiz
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
            key={currentQuestion.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="stationery-card rounded-3xl p-6 sm:p-8"
          >
            <div className="flex items-center justify-between text-xs text-[#8A7477] mb-4">
              <span className="tabular-nums font-medium">
                Question {stepIndex + 1} of {questions.length}
              </span>
              <span className="font-hand text-base text-[#D98598]">
                pick one ♡
              </span>
            </div>

            <h3 className="font-display text-2xl sm:text-[26px] font-medium text-[#493746] leading-snug text-balance">
              {currentQuestion.question}
            </h3>

            <div className="mt-6 space-y-3">
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedOption?.id === opt.id;
                const isDimmed = Boolean(selectedOption && !isSelected);

                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(selectedOption)}
                    onClick={() => handleSelectOption(opt)}
                    whileHover={
                      prefersReducedMotion || selectedOption
                        ? undefined
                        : { x: 4 }
                    }
                    whileTap={
                      prefersReducedMotion || selectedOption
                        ? undefined
                        : { scale: 0.985 }
                    }
                    className={`w-full min-h-[48px] text-left px-5 py-3.5 rounded-2xl border text-[15px] font-medium transition-all flex items-center justify-between cursor-pointer disabled:cursor-default ${
                      isSelected
                        ? 'bg-[#FCE8EC] border-[#D98598] text-[#493746] shadow-sm'
                        : isDimmed
                          ? 'bg-[#FFF9F3]/60 border-[#D98598]/15 text-[#8A7477]/65'
                          : 'bg-[#FFF9F3] border-[#D98598]/25 text-[#493746] hover:bg-[#FCE8EC]/55 hover:border-[#D98598]/50'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {isSelected && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="text-[#D98598] text-base"
                        aria-hidden="true"
                      >
                        ♡
                      </motion.span>
                    )}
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
                <RomanticButton onClick={handleNextQuestion} variant="blush">
                  {stepIndex + 1 < questions.length ? 'Next question →' : 'See our result ♡'}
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
              <svg width="26" height="26" viewBox="0 0 24 24" fill="#D98598" aria-hidden="true">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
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
