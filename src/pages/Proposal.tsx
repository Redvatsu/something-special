import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RomanticButton } from '../components/Button.tsx';
import { SITE_CONTENT } from '../data/content.ts';

interface ProposalProps {
  onSelectResponse: (label: string, buttonId: string) => Promise<void>;
}

export function Proposal({ onSelectResponse }: ProposalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const handleChoose = async (label: string, id: string) => {
    if (submittingId) return;
    setSubmittingId(id);
    await onSelectResponse(label, id);
    setConfirmed(true);
  };

  return (
    <section className="relative z-10 w-full max-w-2xl mx-auto px-5 py-6 sm:py-10 flex flex-col items-center">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full bg-white rounded-[30px] border border-[#D98598]/35 px-6 py-11 sm:px-14 sm:py-16 text-center shadow-[0_26px_64px_-24px_rgba(217,133,152,0.48)]"
      >
        {/* Subtle pressed flower & heart corner motifs */}
        <svg
          width="58"
          height="58"
          viewBox="0 0 60 60"
          fill="none"
          aria-hidden="true"
          className="absolute top-3.5 left-3.5 opacity-70 pointer-events-none"
        >
          <circle cx="18" cy="18" r="6" fill="#FCE8EC" />
          <circle cx="26" cy="14" r="4.5" fill="#EEE8FA" />
          <circle cx="14" cy="27" r="4.5" fill="#F2B8C6" fillOpacity="0.6" />
          <path d="M18 24C21 31 28 36 36 38" stroke="#8B6F68" strokeOpacity="0.4" strokeWidth="1.2" strokeLinecap="round" />
        </svg>

        <svg
          width="58"
          height="58"
          viewBox="0 0 60 60"
          fill="none"
          aria-hidden="true"
          className="absolute bottom-3.5 right-3.5 opacity-70 pointer-events-none rotate-180"
        >
          <circle cx="18" cy="18" r="6" fill="#FCE8EC" />
          <circle cx="26" cy="14" r="4.5" fill="#EEE8FA" />
          <circle cx="14" cy="27" r="4.5" fill="#F2B8C6" fillOpacity="0.6" />
          <path d="M18 24C21 31 28 36 36 38" stroke="#8B6F68" strokeOpacity="0.4" strokeWidth="1.2" strokeLinecap="round" />
        </svg>

        {/* Little heart emblem */}
        <motion.div
          animate={prefersReducedMotion ? undefined : { scale: [1, 1.09, 1] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="w-13 h-13 mx-auto rounded-full bg-[#FCE8EC] border border-[#F2B8C6] flex items-center justify-center mb-7"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="#D98598" aria-hidden="true">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </motion.div>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12 }}
          className="text-[11px] sm:text-xs font-medium tracking-[0.24em] text-[#8B6F68] uppercase"
        >
          {SITE_CONTENT.proposal.kicker}
        </motion.p>

        <motion.h2
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.24 }}
          className="mt-6 font-display text-3xl sm:text-4xl md:text-[44px] font-semibold text-[#493746] leading-tight text-balance"
        >
          {SITE_CONTENT.proposal.mainLine}
        </motion.h2>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.4 }}
          className="mt-4 font-display text-2xl sm:text-3xl md:text-[36px] font-medium text-[#493746] leading-snug text-balance"
        >
          <span>{SITE_CONTENT.proposal.prominentPrefix} </span>
          <span className="text-[#D98598] italic font-semibold underline decoration-[#F2B8C6] decoration-2 underline-offset-4">
            {SITE_CONTENT.proposal.prominentLine}
          </span>
        </motion.p>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.55 }}
          className="mt-6 font-hand text-xl sm:text-2xl text-[#8A7477]"
        >
          {SITE_CONTENT.proposal.handwrittenMarginNote}
        </motion.p>

        {confirmed ? (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-10 py-3 px-6 inline-flex items-center gap-2 rounded-full bg-[#FCE8EC] text-[#493746] font-medium text-sm"
          >
            <span>Answer saved ♡</span>
          </motion.div>
        ) : (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.65 }}
            className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4"
          >
            {SITE_CONTENT.proposal.buttons.map((btn, idx) => (
              <RomanticButton
                key={btn.id}
                variant={idx === 0 ? 'primary' : 'blush'}
                disabled={Boolean(submittingId)}
                onClick={() => void handleChoose(btn.label, btn.id)}
                className="w-full sm:w-auto"
              >
                {submittingId === btn.id ? 'Saving ♡...' : btn.label}
              </RomanticButton>
            ))}
          </motion.div>
        )}
      </motion.div>
    </section>
  );
}
