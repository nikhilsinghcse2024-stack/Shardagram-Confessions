import React, { useEffect, useState } from 'react';

const SESSION_KEY = 'shardagram_splash_seen';

export const SplashPreview: React.FC = () => {
  const [phase, setPhase] = useState<'visible' | 'fading' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done';
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'done';
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1' ? 'done' : 'visible';
    } catch {
      return 'visible';
    }
  });

  useEffect(() => {
    if (phase === 'done') return;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
    const fadeTimer = window.setTimeout(() => setPhase('fading'), 850);
    const doneTimer = window.setTimeout(() => setPhase('done'), 1250);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      aria-hidden="true"
      className={[
        'fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[var(--paper)] transition-opacity duration-400 ease-out',
        phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100',
      ].join(' ')}
    >
      <img
        src="/assets/aistudio/1000268062-removebg-preview__1__e1161f3d.png"
        alt=""
        referrerPolicy="no-referrer"
        className={[
          'w-56 h-56 sm:w-72 sm:h-72 object-contain dark:invert dark:hue-rotate-180 transition-transform duration-500 ease-out',
          phase === 'fading' ? 'scale-105' : 'scale-100',
        ].join(' ')}
      />
    </div>
  );
};
