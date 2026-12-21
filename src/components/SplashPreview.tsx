import React, { useEffect, useState } from 'react';

interface SplashPreviewProps {
  theme: 'light' | 'dark';
}

export const SplashPreview: React.FC<SplashPreviewProps> = ({ theme }) => {
  const [phase, setPhase] = useState<'visible' | 'fading' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done';
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'done';
    return 'visible';
  });

  useEffect(() => {
    if (phase === 'done') return;
    const fadeTimer = window.setTimeout(() => setPhase('fading'), 750);
    const doneTimer = window.setTimeout(() => setPhase('done'), 1150);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'done') return null;

  const isDark = theme === 'dark';

  return (
    <div
      aria-hidden="true"
      className={[
        'fixed inset-0 z-[100] flex flex-col items-center justify-center transition-opacity duration-300 ease-out',
        isDark ? 'bg-[#121019]' : 'bg-[#FBF8F3]',
        phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100',
      ].join(' ')}
    >
      <img
        src="/assets/aistudio/1000268062-removebg-preview__1__e1161f3d.png"
        alt="Shardagram Agra"
        referrerPolicy="no-referrer"
        className={[
          'w-60 h-60 sm:w-72 sm:h-72 object-contain transition-transform duration-300 ease-out',
          isDark ? 'invert hue-rotate-180' : '',
          phase === 'fading' ? 'scale-105' : 'scale-100',
        ].join(' ')}
      />
    </div>
  );
};
