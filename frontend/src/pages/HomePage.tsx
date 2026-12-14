import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen, Search, BarChart3, TrendingUp,
  Building2, GitBranch, MapPin, ArrowRight,
  CheckCircle, Clock,
} from 'lucide-react';
import { getSummary } from '../lib/api';
import type { SummaryStats } from '../lib/types';
import { useCountUp } from '../hooks/useCountUp';

/* ─── Animated Stat Cell ───────────────────────────────────────── */
function AnimatedStat({
  icon: Icon,
  label,
  value,
  to,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: number;
  to: string;
}) {
  const { ref, value: animated } = useCountUp(value, 900);

  return (
    <Link
      to={to}
      className="ledger-stat-item group cursor-pointer transition-colors hover:bg-[var(--paper-deep)]"
    >
      <div ref={ref as unknown as React.Ref<HTMLDivElement>}>
        <Icon size={18} className="mx-auto mb-1 text-[var(--rust)] transition-transform group-hover:scale-110" />
        <div className="font-mono font-bold text-2xl text-[var(--ink)]">
          {(animated ?? 0).toLocaleString()}
        </div>
        <div className="micro-label mt-1 text-[9px] group-hover:text-[var(--rust-dark)] transition-colors">
          {label}
        </div>
      </div>
    </Link>
  );
}

/* ─── Last Prediction (from sessionStorage) ────────────────────── */
interface LastPrediction {
  rank: string;
  category: string;
  gender: string;
  timestamp: number;
}

function getLastPrediction(): LastPrediction | null {
  try {
    const raw = sessionStorage.getItem('last_prediction');
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/* ─── HomePage ─────────────────────────────────────────────────── */
export default function HomePage() {
  const [stats, setStats] = useState<SummaryStats | null>(null);
  const [heroRank, setHeroRank] = useState('');
  const [lastPred, setLastPred] = useState<LastPrediction | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    getSummary().then(setStats).catch(console.error);
    setLastPred(getLastPrediction());
  }, []);

  const handleHeroPredict = (e: React.FormEvent) => {
    e.preventDefault();
    const r = parseInt(heroRank);
    if (!r || r < 1) return;
    navigate(`/predict?rank=${heroRank}`);
  };

  return (
    <div className="min-h-screen pt-20 pb-16">
      {/* Hero Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-center">
        <div className="flex justify-center mb-4">
          <span className="stamp stamp-rust">
            official final phase statement • 2025
          </span>
        </div>

        {/* Hero headline */}
        <h1 className="hero-headline text-4xl sm:text-6xl mb-3">
          TGEAPCET 2025 last rank predictor &amp; allotment analytics
        </h1>

        {/* Torn ticket divider */}
        <div className="ticket-divider" />

        <p className="text-base sm:text-lg max-w-2xl mx-auto mb-8 text-[var(--ink-soft)] leading-relaxed">
          find your eligible engineering colleges, browse historical cut-off ledgers, and explore cutoff distribution analytics — all calculated server-side using python and pandas.
        </p>

        {/* Hero Quick Prediction */}
        <form onSubmit={handleHeroPredict} className="flex items-center justify-center gap-2 max-w-sm mx-auto mb-6">
          <input
            type="number"
            className="flex-1 font-mono text-xs text-center"
            placeholder="Enter your EAPCET rank..."
            value={heroRank}
            onChange={e => setHeroRank(e.target.value)}
            min={1}
            autoComplete="off"
          />
          <button type="submit" className="btn-vintage py-2.5 px-5 text-xs">
            <Search size={14} />
            predict
          </button>
        </form>

        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/predict" className="btn-vintage">
            <Search size={14} />
            predict my colleges
          </Link>
          <Link to="/browse" className="btn-vintage btn-vintage--outline">
            browse data ledger
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* Recent Prediction Banner */}
      {lastPred && (
        <section className="max-w-5xl mx-auto px-4 mb-6">
          <Link
            to={`/predict?rank=${lastPred.rank}`}
            className="form-panel flex items-center gap-4 p-4 hover:bg-[var(--paper-deep)] transition-colors cursor-pointer"
          >
            <Clock size={16} className="text-[var(--rust)] flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="micro-label text-[10px] text-[var(--rust-dark)] mb-0.5">
                CONTINUE LAST PREDICTION
              </div>
              <div className="font-mono text-xs text-[var(--ink)]">
                Rank <span className="font-bold text-[var(--rust-dark)]">{lastPred.rank}</span>
                {' • '}{lastPred.category}{' • '}{lastPred.gender}
              </div>
            </div>
            <span className="micro-label text-[9px] text-[var(--rust-dark)] flex items-center gap-1">
              resume <ArrowRight size={10} />
            </span>
          </Link>
        </section>
      )}

      {/* Stats Row — Interactive, animated */}
      {stats && (
        <section className="max-w-5xl mx-auto px-4 my-8">
          <div className="section-label mb-4">
            REGISTRY TOTALS &amp; SUMMARY
          </div>
          <div className="ledger-stats-row grid-cols-2 sm:grid-cols-4">
            <AnimatedStat icon={Building2} label="TOTAL COLLEGES" value={stats.total_colleges} to="/browse" />
            <AnimatedStat icon={GitBranch} label="ACADEMIC BRANCHES" value={stats.total_branches} to="/analytics" />
            <AnimatedStat icon={MapPin} label="DISTRICTS COVERED" value={stats.total_districts} to="/analytics" />
            <AnimatedStat icon={BarChart3} label="RECORD ENTRIES" value={stats.total_records} to="/browse" />
          </div>
        </section>
      )}

      {/* Dataset Status */}
      <section className="max-w-5xl mx-auto px-4 mb-8">
        <div className="flex flex-wrap items-center justify-center gap-4 py-3 border-t border-b border-dashed border-[var(--line-strong)]">
          <span className="flex items-center gap-1.5 micro-label text-[10px]">
            <CheckCircle size={12} className="text-[var(--olive)]" />
            <span className="text-[var(--olive-deep)] font-bold">FINAL PHASE DATASET</span>
          </span>
          {stats && (
            <>
              <span className="micro-label text-[9px] text-[var(--ink-soft)]">
                {stats.total_colleges} colleges
              </span>
              <span className="micro-label text-[9px] text-[var(--ink-soft)]">
                {stats.total_branches} branches
              </span>
              <span className="micro-label text-[9px] text-[var(--ink-soft)]">
                {(stats.total_records ?? 0).toLocaleString()} records
              </span>
            </>
          )}
          <span className="stamp stamp-olive text-[8px]">
            updated 2025
          </span>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="max-w-5xl mx-auto px-4 py-8">
        <div className="section-label mb-6">
          LEDGER MODULES &amp; TOOLS
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: Search,
              title: 'Rank Eligibility Calculator',
              stamp: 'MODULE I',
              stampCls: 'stamp-rust',
              desc: 'calculate eligible engineering colleges based on candidate rank, reservation quota, and gender category quota.',
              link: '/predict',
            },
            {
              icon: BarChart3,
              title: 'Master Allotment Explorer',
              stamp: 'MODULE II',
              stampCls: 'stamp-mustard',
              desc: 'search and filter the complete dataset by college code, branch name, district, and cutoff rank range.',
              link: '/browse',
            },
            {
              icon: TrendingUp,
              title: 'Statistical Audit Dashboard',
              stamp: 'MODULE III',
              stampCls: 'stamp-olive',
              desc: 'view category distributions, college competitiveness, branch popularity maps, and district totals.',
              link: '/analytics',
            },
          ].map((card, idx) => (
            <Link
              key={card.title}
              to={card.link}
              className="result-card flex-col p-6 hover:no-underline group justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="micro-label font-bold text-[var(--rust-dark)]">
                    #0{idx + 1}
                  </span>
                  <span className={`stamp ${card.stampCls}`}>{card.stamp}</span>
                </div>
                <h3 className="font-serif italic font-semibold text-lg text-[var(--ink)] mb-2 group-hover:text-[var(--rust)] transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs text-[var(--ink-soft)] leading-relaxed mb-6">
                  {card.desc}
                </p>
              </div>
              <div className="micro-label text-[10px] text-[var(--rust-dark)] font-bold flex items-center gap-1">
                open module <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t-2 border-[var(--ink)] bg-[var(--paper-alt)] mt-12">
        <div className="max-w-5xl mx-auto px-4 text-center text-[var(--ink-soft)] space-y-2">
          <div className="flex items-center justify-center gap-2 micro-label text-[11px] text-[var(--ink)]">
            <BookOpen size={14} className="text-[var(--rust)]" />
            <span>TGEAPCET 2025 FINAL PHASE LAST RANK STATEMENT</span>
          </div>
          <p className="micro-label text-[9px] opacity-75">
            ALL DATASET FILTERING, SORTING, SEARCHING &amp; PREDICTIONS PERFORMED IN PYTHON VIA PANDAS • REACT PRESENTATION ONLY
          </p>
        </div>
      </footer>
    </div>
  );
}
