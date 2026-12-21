import React, { createContext, useCallback, useContext, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

type ToastKind = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}

interface ToastContextValue {
  showToast: (message: string, kind?: ToastKind) => void;
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} });

export const useToast = () => useContext(ToastContext);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const remove = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, kind: ToastKind = 'info') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, message, kind }]);
      setTimeout(() => remove(id), 4000);
    },
    [remove]
  );

  const toastPortal = (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed top-[max(12px,env(safe-area-inset-top,0px))] md:top-auto md:bottom-6 left-1/2 -translate-x-1/2 flex flex-col gap-2 w-[calc(100%-24px)] sm:w-[calc(100%-32px)] max-w-md pointer-events-none"
      style={{ zIndex: 100000 }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-[16px] bg-[var(--ink)] text-[var(--paper)] shadow-[var(--shadow-pop)] text-sm animate-rise"
        >
          {t.kind === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 text-[#7EE2B8]" />}
          {t.kind === 'error' && <AlertCircle className="w-4 h-4 shrink-0 text-[#FF9B85]" />}
          {t.kind === 'info' && <Info className="w-4 h-4 shrink-0 text-[#FFD9C7]" />}
          <span className="flex-1 leading-snug">{t.message}</span>
          <button
            type="button"
            onClick={() => remove(t.id)}
            aria-label="Dismiss notification"
            className="opacity-70 hover:opacity-100 cursor-pointer p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {typeof document !== 'undefined' ? createPortal(toastPortal, document.body) : toastPortal}
    </ToastContext.Provider>
  );
};
