import { Music, VolumeX } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

interface MusicToggleProps {
  isPlaying: boolean;
  onToggle: () => void;
}

export function MusicToggle({ isPlaying, onToggle }: MusicToggleProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onToggle}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
      aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
      aria-pressed={isPlaying}
      className="inline-flex items-center gap-2 min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-full bg-white/85 backdrop-blur-sm border border-[#D98598]/25 text-[#493746] hover:bg-white shadow-[0_6px_18px_-10px_rgba(73,55,70,0.22)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
    >
      {isPlaying ? (
        <Music className="w-4 h-4 text-[#D98598]" aria-hidden="true" />
      ) : (
        <VolumeX className="w-4 h-4 text-[#8A7477]" aria-hidden="true" />
      )}
      <span className="text-xs font-medium hidden sm:inline">
        {isPlaying ? 'Music on' : 'Play music'}
      </span>
    </motion.button>
  );
}
