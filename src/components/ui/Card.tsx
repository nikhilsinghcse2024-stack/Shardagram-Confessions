import React from 'react';
import { PastelKey } from '../../types';

interface CardProps {
  pastel?: PastelKey;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}

const PASTEL_MAP: Record<PastelKey, string> = {
  peach: 'pastel-peach',
  lavender: 'pastel-lavender',
  mint: 'pastel-mint',
  butter: 'pastel-butter',
};

export const Card: React.FC<CardProps> = ({
  pastel,
  className = '',
  children,
  onClick,
}) => (
  <div
    onClick={onClick}
    className={[
      'rounded-[20px] border-[1.5px] border-[var(--hairline)] transition-transform duration-200',
      pastel ? PASTEL_MAP[pastel] : 'bg-[var(--card)]',
      onClick ? 'cursor-pointer hover:-translate-y-0.5' : '',
      className,
    ].join(' ')}
  >
    {children}
  </div>
);

interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export const Chip: React.FC<ChipProps> = ({
  active = false,
  className = '',
  children,
  ...rest
}) => (
  <button
    type="button"
    aria-pressed={active}
    className={[
      'inline-flex items-center justify-center rounded-full px-3.5 sm:px-4 min-h-[40px] sm:min-h-[38px] text-sm font-medium whitespace-nowrap shrink-0 snap-start cursor-pointer',
      'border-[1.5px] transition-colors duration-150',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
      active
        ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
        : 'bg-[var(--card)] text-[var(--ink-soft)] border-[var(--hairline)] hover:border-[var(--ink)] hover:text-[var(--ink)]',
      className,
    ].join(' ')}
    {...rest}
  >
    {children}
  </button>
);
