import { useState, useEffect, useCallback, Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import CommandPalette from './components/CommandPalette';
import HomePage from './pages/HomePage';
import PredictorPage from './pages/PredictorPage';
import BrowsePage from './pages/BrowsePage';
import AnalyticsPage from './pages/AnalyticsPage';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught React UI error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen pt-24 pb-16 px-4 flex flex-col items-center justify-center text-center bg-[var(--paper)]">
          <div className="form-panel max-w-lg p-8 space-y-4">
            <span className="stamp stamp-rust text-xs">TELEMETRY ERROR HANDLER</span>
            <h2 className="font-serif italic text-2xl font-bold text-[var(--ink)]">
              Application Telemetry Notice
            </h2>
            <p className="text-xs text-[var(--ink-soft)] leading-relaxed">
              A temporary interface error occurred while rendering data. Please refresh or return to the home ledger.
            </p>
            <div className="pt-2">
              <button
                onClick={() => window.location.href = '/'}
                className="btn-vintage text-xs py-2 px-4"
              >
                Return to Home Ledger
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);

  const handleGlobalKey = useCallback((e: KeyboardEvent) => {
    // Ctrl+K or Cmd+K
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      setPaletteOpen(o => !o);
      return;
    }
    // "/" shortcut — only when not in an input/textarea/select
    if (e.key === '/') {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      e.preventDefault();
      setPaletteOpen(true);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [handleGlobalKey]);

  return (
    <ErrorBoundary>
      <Router>
        <div className="min-h-screen bg-[var(--paper)]">
          <Navbar onOpenPalette={() => setPaletteOpen(true)} />
          <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/predict" element={<PredictorPage />} />
            <Route path="/browse" element={<BrowsePage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
          </Routes>
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
