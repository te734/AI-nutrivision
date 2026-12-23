import React, { useState } from 'react';
import { Leaf } from 'lucide-react';

export const NutriVisionLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 select-none">
    <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-green-400 via-emerald-500 to-green-600 flex items-center justify-center shadow-sm">
      <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20c4.5-2.5 7-6.5 7-11 0-2-1-4-3-5-2.5 1-4 3-4 5 0-2-1.5-4-4-5-2 1-3 3-3 5 0 4.5 2.5 8.5 7 11z" />
        <path d="M12 9v11" />
      </svg>
    </span>
    {!compact && (
      <span className="font-display font-extrabold text-sm sm:text-base tracking-tight text-green-800 leading-tight">
        Smart AI NutriVision
      </span>
    )}
  </span>
);

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackGradient?: string;
  fallbackTitle?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackGradient = 'from-green-200 via-emerald-100 to-white',
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br ${fallbackGradient} flex flex-col items-center justify-center p-6 text-green-900`}
        role="img"
        aria-label={alt}
      >
        <Leaf className="w-8 h-8 mb-2 opacity-80" />
        <span className="font-display font-semibold text-sm text-center">
          {fallbackTitle ?? alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
