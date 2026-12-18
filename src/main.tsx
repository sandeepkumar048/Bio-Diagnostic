import { Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { PatientAuthProvider } from './context/PatientAuthContext.tsx';
import './index.css';

// Tier 1 Google Maps Platform quota and auth failure listeners
(window as Window & { gm_authFailure?: () => void }).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};

const origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  origConsoleError.apply(console, args);
  try {
    const msg = args
      .map((a) => {
        if (typeof a === 'string') return a;
        if (a instanceof Error) return a.message;
        try {
          return String(a);
        } catch {
          return '';
        }
      })
      .join(' ');
    if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  } catch {
    // never let console inspection throw
  }
};

class RootErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    origConsoleError.call(console, 'Application render error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F9FD] text-[#111629] px-6 text-center">
          <div className="max-w-md rounded-3xl bg-white border border-[#0E1D5C]/12 shadow-lg p-8">
            <h1 className="font-display text-2xl font-bold text-[#0E1D5C] mb-2">
              Biodiagnostics Path Labs
            </h1>
            <p className="text-sm text-[#647087] mb-6">
              The page encountered an unexpected issue while loading. Reload to restore the session.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bg-[#E63920] hover:bg-[#cc2e17] text-white text-sm font-semibold px-6 py-2.5 rounded-full cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <RootErrorBoundary>
      <PatientAuthProvider>
        <App />
      </PatientAuthProvider>
    </RootErrorBoundary>
  );
}

