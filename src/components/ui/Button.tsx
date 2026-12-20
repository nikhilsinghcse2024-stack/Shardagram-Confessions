import React from 'react';

type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'danger' | 'dark';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--accent)] text-[#17151F] border-[1.5px] border-[var(--ink)] hover:bg-[var(--accent-hover)] shadow-[0_2px_0_var(--ink)] dark:shadow-[0_2px_0_rgba(0,0,0,0.45)]',
  dark:
    'bg-[var(--ink)] text-[var(--paper)] border-[1.5px] border-[var(--ink)] hover:opacity-90',
  outline:
    'bg-[var(--card)] text-[var(--ink)] border-[1.5px] border-[var(--ink)] hover:bg-[var(--paper)]',
  ghost:
    'bg-transparent text-[var(--ink-soft)] border-[1.5px] border-transparent hover:bg-[var(--hairline)] hover:text-[var(--ink)]',
  danger:
    'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border-[1.5px] border-rose-300 dark:border-rose-800 hover:bg-rose-200 dark:hover:bg-rose-900/70',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-4 py-1.5 text-sm gap-1.5',
  md: 'min-h-[44px] px-5 py-2.5 text-sm gap-2',
  lg: 'min-h-[50px] px-7 py-3 text-base gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...rest
}) => (
  <button
    className={[
      'inline-flex items-center justify-center rounded-full font-medium whitespace-nowrap shrink-0 cursor-pointer',
      'transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)]',
      'disabled:opacity-50 disabled:pointer-events-none',
      VARIANT_CLASSES[variant],
      SIZE_CLASSES[size],
      fullWidth ? 'w-full' : '',
      className,
    ].join(' ')}
    {...rest}
  >
    {children}
  </button>
);
