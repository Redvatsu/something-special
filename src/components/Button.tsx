import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface RomanticButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'blush';
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
  ariaLabel?: string;
}

export function RomanticButton({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  className = '',
  type = 'button',
  ariaLabel,
}: RomanticButtonProps) {
  const prefersReducedMotion = useReducedMotion();

  const variantClasses =
    variant === 'primary'
      ? 'bg-[#D98598] text-white hover:bg-[#cc7387] shadow-[0_10px_24px_-8px_rgba(217,133,152,0.55)] border border-[#D98598]'
      : variant === 'blush'
        ? 'bg-[#FCE8EC] text-[#493746] hover:bg-[#f7d8df] border border-[#F2B8C6] shadow-[0_8px_20px_-10px_rgba(217,133,152,0.35)]'
        : 'bg-white text-[#493746] hover:bg-[#FFF9F3] border border-[#D98598]/35 shadow-sm';

  return (
    <motion.button
      type={type}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onClick}
      whileHover={prefersReducedMotion || disabled ? undefined : { y: -2, scale: 1.015 }}
      whileTap={prefersReducedMotion || disabled ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-full text-[15px] font-medium tracking-wide transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 ${variantClasses} ${className}`}
    >
      {children}
    </motion.button>
  );
}
