import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  children,
  maxWidthClass = 'max-w-xl',
}) => {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const modalNode = (
    <div
      className="fixed inset-0 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#17151F]/55 backdrop-blur-[2px]"
      style={{ zIndex: 9000, backgroundColor: 'rgba(23, 21, 31, 0.58)' }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClass} max-h-[92vh] max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-[24px] sm:rounded-[24px] bg-[var(--card)] border-[1.5px] border-[var(--hairline)] px-4 sm:px-6 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:py-6 shadow-[var(--shadow-pop)] animate-rise`}
      >
        <div
          aria-hidden="true"
          className="sm:hidden w-10 h-1 rounded-full bg-[var(--ink)]/20 mx-auto mb-3"
        />
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--ink)] truncate">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-h-[42px] min-w-[42px] sm:min-h-[40px] sm:min-w-[40px] rounded-full flex items-center justify-center border-[1.5px] border-[var(--hairline)] text-[var(--ink-soft)] hover:text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
