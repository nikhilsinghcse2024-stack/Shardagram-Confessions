import React from 'react';
import { AppRoute } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  navigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate }) => (
  <footer className="mt-14 sm:mt-20 border-t-[2px] border-[var(--divider)] bg-[var(--paper)] pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))] md:pb-12">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <span className="inline-flex items-center justify-center shrink-0">
            <img
              src="/assets/aistudio/1000268062-removebg-preview__1__e1161f3d.png"
              alt="Shardagram Agra logo"
              referrerPolicy="no-referrer"
              className="w-14 h-14 sm:w-16 sm:h-16 object-contain scale-125 dark:invert dark:hue-rotate-180 transition-[filter]"
            />
          </span>
          <p className="font-display text-base sm:text-lg font-extrabold text-[var(--ink)]">
            Shardagram Agra ·{' '}
            <a
              href="https://instagram.com/shardagram.agra"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium underline decoration-[var(--accent)] decoration-2 underline-offset-4 hover:opacity-80"
            >
              @shardagram.agra
            </a>
          </p>
        </div>
        <p className="text-sm text-[var(--ink-soft)]">
          Run by Students. Not an Official University page.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-[var(--ink-soft)]">
        <button
          type="button"
          onClick={() => navigate('rules')}
          className="hover:text-[var(--ink)] cursor-pointer whitespace-nowrap"
        >
          Rules
        </button>
        <button
          type="button"
          onClick={() => navigate('rules')}
          className="hover:text-[var(--ink)] cursor-pointer whitespace-nowrap"
        >
          Privacy
        </button>
        <a
          href="https://instagram.com/shardagram.agra"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-[var(--ink)] whitespace-nowrap"
        >
          Instagram
        </a>
        <button
          type="button"
          onClick={() => navigate('admin')}
          className="hover:text-[var(--ink)] cursor-pointer whitespace-nowrap opacity-70 hover:opacity-100"
        >
          Moderation
        </button>
        <PWAInstallButton />
      </div>
    </div>
  </footer>
);
