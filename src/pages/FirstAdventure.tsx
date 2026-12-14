import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RomanticButton } from '../components/Button.tsx';
import { SITE_CONTENT, type AdventureOption } from '../data/content.ts';

interface FirstAdventureProps {
  onSelectAdventure: (option: AdventureOption) => Promise<void>;
  onContinue: () => void;
}

function AdventureIllustration({ kind }: { kind: AdventureOption['illustration'] }) {
  switch (kind) {
    case 'coffee':
      return (
        <svg viewBox="0 0 120 84" className="w-28 h-20 mx-auto" fill="none" aria-hidden="true">
          <ellipse cx="60" cy="68" rx="36" ry="7" fill="#FCE8EC" />
          <path d="M36 30H78V49C78 59 69 66 57 66C45 66 36 59 36 49V30Z" fill="#FFF9F3" stroke="#D98598" strokeWidth="2" />
          <path d="M78 35H86C90 35 93 38 93 42.5C93 47 90 50 86 50H78" stroke="#D98598" strokeWidth="2" strokeLinecap="round" />
          <path d="M50 22C50 18 53 16 53 12" stroke="#A99ACB" strokeWidth="2" strokeLinecap="round" />
          <path d="M62 22C62 18 65 16 65 12" stroke="#A99ACB" strokeWidth="2" strokeLinecap="round" />
          <path d="M57 43C58.8 40.8 62.2 41.2 62.8 44C63.4 46.8 59.5 49.6 57 52C54.5 49.6 50.6 46.8 51.2 44C51.8 41.2 55.2 40.8 57 43Z" fill="#F2B8C6" />
        </svg>
      );
    case 'sunset':
      return (
        <svg viewBox="0 0 120 84" className="w-28 h-20 mx-auto" fill="none" aria-hidden="true">
          <rect x="16" y="12" width="88" height="58" rx="14" fill="#FCE8EC" />
          <circle cx="60" cy="48" r="16" fill="#F2B8C6" stroke="#D98598" strokeWidth="1.8" />
          <path d="M16 52C34 45 48 56 64 51C80 46 94 54 104 50V58C104 64.6 98.6 70 92 70H28C21.4 70 16 64.6 16 58V52Z" fill="#EEE8FA" />
          <path d="M36 25L37.5 28.5L41 30L37.5 31.5L36 35L34.5 31.5L31 30L34.5 28.5L36 25Z" fill="#A99ACB" />
          <path d="M84 22L85.2 24.8L88 26L85.2 27.2L84 30L82.8 27.2L80 26L82.8 24.8L84 22Z" fill="#D98598" />
        </svg>
      );
    case 'movie':
      return (
        <svg viewBox="0 0 120 84" className="w-28 h-20 mx-auto" fill="none" aria-hidden="true">
          <rect x="20" y="16" width="80" height="52" rx="12" fill="#EEE8FA" stroke="#A99ACB" strokeWidth="1.8" />
          <rect x="28" y="24" width="64" height="36" rx="6" fill="#FFF9F3" />
          <path d="M60 36C62 33.4 66 33.8 66.8 37C67.5 40.2 63 43.4 60 46.2C57 43.4 52.5 40.2 53.2 37C54 33.8 58 33.4 60 36Z" fill="#D98598" />
          <circle cx="34" cy="64" r="3" fill="#F2B8C6" />
          <circle cx="44" cy="64" r="3" fill="#F2B8C6" />
        </svg>
      );
    case 'adventure':
      return (
        <svg viewBox="0 0 120 84" className="w-28 h-20 mx-auto" fill="none" aria-hidden="true">
          <circle cx="60" cy="42" r="27" fill="#FFF9F3" stroke="#D98598" strokeWidth="1.8" strokeDasharray="4 3" />
          <path d="M60 22L66 36L80 42L66 48L60 62L54 48L40 42L54 36L60 22Z" fill="#FCE8EC" stroke="#D98598" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="60" cy="42" r="4" fill="#A99ACB" />
        </svg>
      );
  }
}

export function FirstAdventure({
  onSelectAdventure,
  onContinue,
}: FirstAdventureProps) {
  const prefersReducedMotion = useReducedMotion();
  const options = SITE_CONTENT.adventure.options;

  const [selected, setSelected] = useState<AdventureOption | null>(null);
  const [saving, setSaving] = useState(false);

  const handleChoose = async (option: AdventureOption) => {
    if (saving) return;
    setSelected(option);
    setSaving(true);
    await onSelectAdventure(option);
    setSaving(false);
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
          Just Thinking Ahead
        </p>
        <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#493746] text-balance">
          {SITE_CONTENT.adventure.title}
        </h2>
        <p className="mt-2.5 text-sm sm:text-[15px] text-[#8A7477]">
          {SITE_CONTENT.adventure.subtitle}
        </p>
      </motion.div>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {options.map((opt, idx) => {
          const isSelected = selected?.id === opt.id;
          return (
            <motion.button
              key={opt.id}
              type="button"
              onClick={() => void handleChoose(opt)}
              aria-pressed={isSelected}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={prefersReducedMotion ? undefined : { y: -4 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              className={`text-center p-5 rounded-3xl border transition-all flex flex-col items-center cursor-pointer ${
                isSelected
                  ? 'bg-[#FCE8EC]/70 border-[#D98598] shadow-[0_16px_34px_-18px_rgba(217,133,152,0.55)]'
                  : 'bg-white border-[#D98598]/22 hover:border-[#D98598]/50 shadow-[0_10px_24px_-18px_rgba(73,55,70,0.16)]'
              }`}
            >
              <AdventureIllustration kind={opt.illustration} />
              <h3 className="mt-3 font-display text-xl font-semibold text-[#493746]">
                {opt.title}
              </h3>
              <p className="mt-2 text-xs sm:text-[13px] text-[#8A7477] leading-relaxed">
                {opt.description}
              </p>
              <span className="mt-4 text-xs font-medium text-[#D98598]">
                {isSelected ? 'Selected ♡' : 'Choose this'}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Confirmation Banner & Continue */}
      <div className="mt-8 min-h-[112px] flex flex-col items-center justify-center text-center">
        {selected && (
          <motion.div
            key={selected.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38 }}
            className="flex flex-col items-center gap-4 max-w-lg"
          >
            <p className="font-hand text-2xl sm:text-[26px] text-[#8B6F68] leading-snug">
              {selected.confirmation}
            </p>
            <RomanticButton onClick={onContinue} disabled={saving}>
              {saving ? 'Saving choice...' : SITE_CONTENT.adventure.buttonText}
            </RomanticButton>
          </motion.div>
        )}
      </div>
    </section>
  );
}
