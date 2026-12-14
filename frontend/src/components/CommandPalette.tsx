import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Building2, GitBranch, MapPin, BarChart3 } from 'lucide-react';
import { searchRecords } from '../lib/api';
import type { CollegeResult } from '../lib/types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchResult {
  type: 'college' | 'branch' | 'district' | 'rank' | 'action';
  label: string;
  sublabel?: string;
  path: string;
  params?: Record<string, string>;
}

const QUICK_ACTIONS: SearchResult[] = [
  { type: 'action', label: 'Predict My Colleges', sublabel: 'Enter your rank to find eligible colleges', path: '/predict' },
  { type: 'action', label: 'Browse Allotment Ledger', sublabel: 'Search the complete dataset', path: '/browse' },
  { type: 'action', label: 'Analytics Dashboard', sublabel: 'View statistical distributions', path: '/analytics' },
];

export default function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setResults([]);
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const performSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }

    const trimmed = q.trim();

    // Check if it's a pure number (rank search)
    if (/^\d+$/.test(trimmed)) {
      setResults([
        {
          type: 'rank',
          label: `Predict colleges for rank ${trimmed}`,
          sublabel: 'Open predictor with this rank',
          path: `/predict?rank=${trimmed}`,
        },
      ]);
      setSelectedIdx(0);
      return;
    }

    setLoading(true);
    try {
      const data = await searchRecords(trimmed, 1, 8);
      const seen = new Set<string>();
      const mapped: SearchResult[] = [];

      data.data.forEach((r: CollegeResult) => {
        // College results
        const cKey = r.inst_code;
        if (!seen.has(`c-${cKey}`)) {
          seen.add(`c-${cKey}`);
          mapped.push({
            type: 'college',
            label: r.institute_name,
            sublabel: `${r.inst_code} • ${r.place} • ${r.dist_code}`,
            path: `/browse?college_code=${encodeURIComponent(r.inst_code)}`,
          });
        }

        // Branch results
        const bKey = r.branch_code;
        if (!seen.has(`b-${bKey}`)) {
          seen.add(`b-${bKey}`);
          mapped.push({
            type: 'branch',
            label: r.branch_name,
            sublabel: `Branch Code: ${r.branch_code}`,
            path: `/browse?q=${encodeURIComponent(r.branch_code)}`,
          });
        }
      });

      // Deduplicate + limit
      setResults(mapped.slice(0, 8));
      setSelectedIdx(0);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => performSearch(query), 250);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, performSearch]);

  const displayResults = query.trim() ? results : QUICK_ACTIONS;

  const handleSelect = (item: SearchResult) => {
    onClose();
    navigate(item.path);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx(i => Math.min(i + 1, displayResults.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && displayResults[selectedIdx]) {
      e.preventDefault();
      handleSelect(displayResults[selectedIdx]);
    }
  };

  const TypeIcon = ({ type }: { type: string }) => {
    switch (type) {
      case 'college': return <Building2 size={14} className="text-[var(--rust)]" />;
      case 'branch': return <GitBranch size={14} className="text-[var(--olive)]" />;
      case 'district': return <MapPin size={14} className="text-[var(--mustard-deep)]" />;
      case 'rank': return <BarChart3 size={14} className="text-[var(--rust-dark)]" />;
      default: return <ArrowRight size={14} className="text-[var(--ink-soft)]" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9998] flex items-start justify-center pt-[15vh]"
      onClick={onClose}
      style={{ background: 'rgba(43, 32, 21, 0.45)' }}
    >
      <div
        className="w-full max-w-xl border-2 border-[var(--ink)] bg-[var(--paper)]"
        style={{ boxShadow: '6px 6px 0 var(--ink)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b-2 border-[var(--ink)]">
          <Search size={16} className="text-[var(--rust)] flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            className="flex-1 bg-transparent border-none !p-0 !border-0 font-mono text-sm text-[var(--ink)] placeholder:text-[var(--ink-soft)] placeholder:opacity-50 focus:!shadow-none"
            placeholder="Search colleges, branches, or enter a rank..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{ boxShadow: 'none' }}
          />
          <span className="micro-label text-[9px] px-1.5 py-0.5 border border-[var(--ink)] bg-[var(--paper-alt)] text-[var(--ink-soft)]">
            ESC
          </span>
        </div>

        {/* Results */}
        <div className="max-h-[50vh] overflow-y-auto">
          {loading && (
            <div className="px-4 py-3 micro-label text-[10px] text-[var(--rust)]">
              searching dataset...
            </div>
          )}
          {!loading && displayResults.length === 0 && query.trim() && (
            <div className="px-4 py-6 text-center micro-label text-[10px] text-[var(--ink-soft)]">
              no results found for "{query}"
            </div>
          )}
          {displayResults.map((item, idx) => (
            <button
              key={`${item.type}-${item.label}-${idx}`}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                idx === selectedIdx
                  ? 'bg-[var(--paper-alt)]'
                  : 'bg-transparent hover:bg-[var(--paper-alt)]'
              }`}
              onClick={() => handleSelect(item)}
              onMouseEnter={() => setSelectedIdx(idx)}
              style={{ borderBottom: '1px dashed var(--line)' }}
            >
              <TypeIcon type={item.type} />
              <div className="flex-1 min-w-0">
                <div className="font-mono text-xs font-bold text-[var(--ink)] truncate">
                  {item.label}
                </div>
                {item.sublabel && (
                  <div className="micro-label text-[9px] text-[var(--ink-soft)] truncate mt-0.5">
                    {item.sublabel}
                  </div>
                )}
              </div>
              {idx === selectedIdx && (
                <ArrowRight size={12} className="text-[var(--rust)] flex-shrink-0" />
              )}
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-[var(--line-strong)] flex items-center justify-between bg-[var(--paper-alt)]">
          <div className="micro-label text-[8px] text-[var(--ink-soft)] flex items-center gap-3">
            <span>↑↓ navigate</span>
            <span>↵ select</span>
            <span>esc close</span>
          </div>
          <div className="micro-label text-[8px] text-[var(--ink-soft)]">
            CTRL+K or /
          </div>
        </div>
      </div>
    </div>
  );
}
