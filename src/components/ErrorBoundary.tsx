import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error boundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center p-8">
          <div className="max-w-lg text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-900 border border-slate-800 mb-6">
              <span className="text-4xl">💔</span>
            </div>
            <h1 className="text-3xl font-black text-white mb-4 glow-text">The Vault Fractured</h1>
            <p className="text-slate-400 mb-8 leading-relaxed text-lg">
              An unexpected error occurred. Your letters remain safely stored — try reloading the vault.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="relative group overflow-hidden rounded-xl font-bold text-white px-10 py-4 text-lg transition-all duration-300 transform hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(168,85,247,0.5)]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-magenta)] opacity-90 group-hover:opacity-100 transition-opacity"></div>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-20 bg-white transition-opacity"></div>
              <span className="relative tracking-widest uppercase text-sm">Reload the Vault</span>
            </button>
            {this.state.error && (
              <details className="mt-8 text-left max-w-md mx-auto">
                <summary className="text-slate-500 text-sm cursor-pointer hover:text-slate-400 transition-colors font-medium">
                  Technical details
                </summary>
                <pre className="mt-3 text-xs text-slate-600 bg-slate-950/80 p-5 rounded-2xl overflow-x-auto border border-slate-800 leading-relaxed">
                  {this.state.error.message}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
