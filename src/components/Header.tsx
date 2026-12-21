import React from 'react';
import {
  Flame,
  Instagram,
  MessageSquarePlus,
  Moon,
  ScrollText,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { AppRoute } from '../types';

interface HeaderProps {
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const NAV_ITEMS: { route: AppRoute; label: string }[] = [
  { route: 'wall', label: 'Feed' },
  { route: 'confess', label: 'Confess' },
  { route: 'top', label: 'Top this week' },
  { route: 'rules', label: 'Rules' },
];

export const Header: React.FC<HeaderProps> = ({
  route,
  navigate,
  theme,
  toggleTheme,
}) => {
  return (
    <>
      <header className="sticky top-0 z-30 bg-[var(--paper)]/92 backdrop-blur-md border-b-[1.5px] border-[var(--hairline)]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-[72px] sm:h-[84px] flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-display text-[17px] sm:text-xl tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 sm:gap-2.5 min-w-0"
          >
            <span className="inline-flex items-center justify-center shrink-0">
              <img
                src="/assets/aistudio/1000268062-removebg-preview__1__e1161f3d.png"
                alt="Shardagram Agra logo"
                referrerPolicy="no-referrer"
                className="w-12 h-12 sm:w-16 sm:h-16 object-contain scale-110 sm:scale-125 dark:invert dark:hue-rotate-180 transition-[filter]"
              />
            </span>
            <span className="flex items-baseline truncate">
              <span className="font-extrabold">Shardagram</span>
              <span className="font-medium ml-1 text-[var(--ink-soft)]">Agra</span>
            </span>
          </button>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = route === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigate(item.route)}
                  className={[
                    'whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors relative',
                    active
                      ? 'text-[var(--ink)] font-bold'
                      : 'text-[var(--ink-soft)] hover:text-[var(--ink)]',
                  ].join(' ')}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full bg-[var(--accent)]" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="https://instagram.com/shardagram.agra"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 min-h-[32px] px-2.5 rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--card)] text-[var(--ink)] text-xs font-medium whitespace-nowrap shrink-0 hover:bg-[var(--peach)] transition-colors"
              aria-label="Shardagram Agra on Instagram"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Instagram</span>
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-h-[32px] min-w-[32px] rounded-full flex items-center justify-center border-[1.5px] border-[var(--hairline)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom thumb-zone tab bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[var(--paper)]/95 backdrop-blur-md border-t-[1.5px] border-[var(--hairline)] pb-safe"
      >
        <div className="grid grid-cols-4 h-[60px]">
          {(
            [
              { route: 'wall', label: 'Feed', Icon: ScrollText },
              { route: 'confess', label: 'Confess', Icon: MessageSquarePlus },
              { route: 'top', label: 'Top', Icon: Flame },
              { route: 'rules', label: 'Rules', Icon: ShieldCheck },
            ] as const
          ).map(({ route: r, label, Icon }) => {
            const active = route === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => navigate(r)}
                className={[
                  'flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] font-medium cursor-pointer transition-all active:scale-95',
                  active ? 'text-[var(--ink)] font-bold' : 'text-[var(--ink-mute)]',
                ].join(' ')}
              >
                <Icon
                  className={`w-5 h-5 ${active ? 'text-[var(--accent)]' : ''}`}
                  strokeWidth={active ? 2.4 : 1.9}
                />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
