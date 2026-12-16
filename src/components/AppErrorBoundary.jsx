import { Component } from 'react';
import { RotateCcw } from 'lucide-react';
import { STORAGE_KEY } from '../utils/storage.js';

export class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetWorkspace = () => {
    try {
      window.localStorage?.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors during emergency reset
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] px-4 py-12 text-[var(--text-primary)]">
        <main className="w-full max-w-[480px] rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <p className="studio-mono text-[11.5px] font-medium uppercase tracking-[0.08em] text-[var(--status-error)]">
            Workspace Recovery
          </p>
          <h1 className="studio-display mt-2 text-[28px] leading-[1.15] text-[var(--text-primary)]">
            Something interrupted StudioSpark.
          </h1>
          <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[var(--text-secondary)]">
            An unexpected interface error occurred. Reload the workspace to continue, or clear saved
            browser state if the issue repeats.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex h-[44px] items-center gap-2 rounded-[4px] bg-[var(--accent-primary)] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reload StudioSpark</span>
            </button>
            <button
              type="button"
              onClick={this.handleResetWorkspace}
              className="inline-flex h-[44px] items-center rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
            >
              Reset Local State &amp; Reload
            </button>
          </div>
        </main>
      </div>
    );
  }
}
