import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Search } from 'lucide-react';

const NAV_LINKS = [
  { to: '/predict', label: 'FIND MY COLLEGES' },
  { to: '/predict#recommender', label: 'RECOMMENDER' },
  { to: '/browse', label: 'BROWSE ALLOTMENT' },
  { to: '/analytics', label: 'ANALYTICS ENGINE' },
];

interface NavbarProps {
  onOpenPalette?: () => void;
}

export default function Navbar({ onOpenPalette }: NavbarProps) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[var(--paper-alt)] text-[var(--ink)]" style={{ borderBottom: '3px double var(--ink)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Masthead Title */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="font-serif italic font-bold text-2xl tracking-tight text-[var(--rust-dark)]">
                  Vanguard
                </span>
                <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--ink-soft)] font-bold hidden sm:inline">
                  TO DIRECT YOUR DECISIONS
                </span>
              </div>
              <div className="font-mono text-[8px] uppercase tracking-wider text-[var(--ink-soft)] opacity-75">
                TG EAPCET 2025 ALLOTMENT REGISTER • NO. 8820494
              </div>
            </div>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1.5">
            {NAV_LINKS.map(link => {
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* Search shortcut button */}
            {onOpenPalette && (
              <button
                onClick={onOpenPalette}
                className="nav-link gap-1.5 ml-1"
                title="Search (Ctrl+K)"
              >
                <Search size={12} />
                <span className="text-[8px] px-1 py-0 border border-[var(--ink-soft)] text-[var(--ink-soft)] leading-tight">
                  ⌘K
                </span>
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-1.5 text-[var(--ink)] border-1.5 border-[var(--ink)] bg-[var(--paper)]"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t-2 border-[var(--ink)] bg-[var(--paper-alt)] text-[var(--ink)]">
          <div className="px-4 py-3 space-y-2">
            {NAV_LINKS.map(link => {
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`nav-link w-full justify-start ${isActive ? 'active' : ''}`}
                >
                  {link.label}
                </Link>
              );
            })}
            {onOpenPalette && (
              <button
                onClick={() => { setMobileOpen(false); onOpenPalette(); }}
                className="nav-link w-full justify-start gap-2"
              >
                <Search size={12} /> SEARCH
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
