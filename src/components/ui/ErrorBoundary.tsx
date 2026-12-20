import React from 'react';
import { Button } from './Button';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Something went wrong.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--paper)] text-[var(--ink)]">
          <div className="max-w-md w-full rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-8 text-center">
            <h1 className="font-display text-2xl font-extrabold mb-2">
              Oops, hit a small snag
            </h1>
            <p className="text-sm text-[var(--ink-soft)] mb-6">
              Please refresh the page to continue reading Shardagram Confessions.
            </p>
            <Button onClick={() => window.location.reload()}>Reload page</Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
