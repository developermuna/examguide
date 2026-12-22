import { Component, type ErrorInfo, type ReactNode } from 'react';
import { STORAGE_KEY } from '../lib/storage';

interface Props {
  children: ReactNode;
  resetKey?: string;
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

  componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, message: '' });
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('examguid runtime error:', error, info.componentStack);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, message: '' });
  };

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
      <div className="flex min-h-[360px] flex-1 items-center justify-center bg-[var(--bg-canvas)] px-4 py-10 text-[var(--text-primary)]">
        <div className="ui-card w-full max-w-md p-6 space-y-4">
          <div className="space-y-1.5">
            <h1 className="font-display text-lg font-semibold text-[var(--text-onyx)]">
              Unable to load this screen
            </h1>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Try again or reload the page. Your saved notes, quizzes, and PYQs stay safe on this device.
            </p>
          </div>
          {this.state.message && (
            <div className="rounded-[12px] border border-red-500/25 bg-red-500/10 px-3 py-2 font-mono text-[11px] text-red-700 dark:text-red-300 break-words">
              {this.state.message}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={this.handleRetry}
              className="rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-4 py-2 text-xs font-semibold text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="rounded-[18px] border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
            >
              Reload app
            </button>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="rounded-[18px] border border-[var(--border-hairline)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
            >
              Reset local data
            </button>
          </div>
        </div>
      </div>
    );
  }
}
