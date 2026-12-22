import { Component, type ErrorInfo, type ReactNode } from 'react';
import { STORAGE_KEY } from '../lib/storage';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('examguid runtime error:', error, info.componentStack);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetAndReload = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg-canvas)] px-4 py-10 text-[var(--text-primary)]">
        <div className="w-full max-w-md rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-lg space-y-4">
          <div className="space-y-1.5">
            <h1 className="font-display text-lg font-extrabold text-[var(--text-onyx)]">
              examguid hit an error
            </h1>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Something went wrong while rendering this screen. Reload the page or reset saved browser data if the issue persists.
            </p>
          </div>
          {this.state.message && (
            <div className="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 font-mono text-[11px] text-red-700 dark:text-red-300 break-words">
              {this.state.message}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="rounded-full bg-[var(--navy)] px-4 py-2 text-xs font-bold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
            >
              Reload app
            </button>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="rounded-full border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
            >
              Reset local data
            </button>
          </div>
        </div>
      </div>
    );
  }
}
