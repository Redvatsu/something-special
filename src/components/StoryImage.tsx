import { useState } from 'react';

interface StoryImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
}

export function StoryImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: StoryImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${aspectClass} w-full rounded-2xl bg-gradient-to-br from-[#FCE8EC] via-[#FFF9F3] to-[#EEE8FA] border border-[#D98598]/25 flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <svg width="44" height="44" viewBox="0 0 24 24" fill="#D98598" aria-hidden="true">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
        <span className="mt-2 font-hand text-lg text-[#8B6F68]">{alt}</span>
      </div>
    );
  }

  return (
    <div
      className={`${aspectClass} w-full overflow-hidden rounded-2xl border border-[#D98598]/22 bg-[#FFF9F3] shadow-[0_16px_38px_-20px_rgba(73,55,70,0.22)] ${className}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
