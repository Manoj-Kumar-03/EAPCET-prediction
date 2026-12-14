import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search, Loader2, AlertCircle, ChevronDown, ChevronUp, CheckCircle, Info,
} from 'lucide-react';
import { predict, getDistricts, getCollegeTypes, getBranches } from '../lib/api';
import type { PredictResponse, CollegeResult, BranchOption } from '../lib/types';

const CATEGORIES = [
  { value: 'OC', label: 'OC' },
  { value: 'BC_A', label: 'BC-A' },
  { value: 'BC_B', label: 'BC-B' },
  { value: 'BC_C', label: 'BC-C' },
  { value: 'BC_D', label: 'BC-D' },
  { value: 'BC_E', label: 'BC-E' },
  { value: 'SC_I', label: 'SC-I' },
  { value: 'SC_II', label: 'SC-II' },
  { value: 'SC_III', label: 'SC-III' },
  { value: 'ST', label: 'ST' },
  { value: 'EWS', label: 'EWS' },
];

const GENDERS = [
  { value: 'GIRLS', label: 'GIRLS' },
  { value: 'BOYS', label: 'BOYS' },
];

function ChanceBadge({ rank, closingRank }: { rank: number; closingRank: number }) {
  const ratio = closingRank / rank;
  if (ratio >= 1.20) {
    return <span className="stamp stamp-safe">SAFE</span>;
  } else if (ratio >= 1.05) {
    return <span className="stamp stamp-moderate">MODERATE</span>;
  } else {
    return <span className="stamp stamp-reach">REACH</span>;
  }
}

interface ActiveSearch {
  rank: string;
  category: string;
  gender: string;
  district: string;
  collegeType: string;
  branch: string;
}

export default function PredictorPage() {
  const [searchParams] = useSearchParams();
  const urlRank = searchParams.get('rank');

  // Form input states (draft state)
  const [rank, setRank] = useState(urlRank || '');
  const [category, setCategory] = useState('OC');
  const [gender, setGender] = useState('GIRLS');
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [selectedCollegeType, setSelectedCollegeType] = useState('ALL');
  const [selectedBranch, setSelectedBranch] = useState('ALL');

  // Locked-in active search state (only updated on explicit submit)
  const [activeSearch, setActiveSearch] = useState<ActiveSearch | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationError, setValidationError] = useState('');
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [sortBy, setSortBy] = useState<'closing_rank' | 'institute_name'>('closing_rank');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Lookups
  const [districtsList, setDistrictsList] = useState<string[]>([]);
  const [collegeTypesList, setCollegeTypesList] = useState<string[]>([]);
  const [branchesList, setBranchesList] = useState<BranchOption[]>([]);

  useEffect(() => {
    getDistricts().then(setDistrictsList).catch(console.error);
    getCollegeTypes().then(setCollegeTypesList).catch(console.error);
    getBranches().then(setBranchesList).catch(console.error);
  }, []);

  const isOutdated = Boolean(
    activeSearch && (
      rank.trim() !== activeSearch.rank ||
      category !== activeSearch.category ||
      gender !== activeSearch.gender ||
      selectedDistrict !== activeSearch.district ||
      selectedCollegeType !== activeSearch.collegeType ||
      selectedBranch !== activeSearch.branch
    )
  );

  const handlePredict = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    setValidationError('');
    setError('');

    const trimmedRank = rank.trim();
    const rankNum = parseInt(trimmedRank, 10);

    // Form Validation (Problem 6)
    if (!trimmedRank) {
      setValidationError('Please enter your EAPCET rank.');
      return;
    }
    if (isNaN(rankNum) || rankNum < 1) {
      setValidationError('Please enter a valid rank greater than 0.');
      return;
    }
    if (rankNum > 200000) {
      setValidationError('EAPCET rank must be 200,000 or lower.');
      return;
    }

    setLoading(true);

    try {
      const data = await predict(rankNum, category, gender);
      setResult(data);
      setActiveSearch({
        rank: trimmedRank,
        category,
        gender,
        district: selectedDistrict,
        collegeType: selectedCollegeType,
        branch: selectedBranch,
      });

      // Save for "Continue Last Prediction" on HomePage
      try {
        sessionStorage.setItem('last_prediction', JSON.stringify({
          rank: trimmedRank,
          category,
          gender,
          timestamp: Date.now(),
        }));
      } catch { /* ignore storage errors */ }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch predictions';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const activeUserRankNum = activeSearch ? parseInt(activeSearch.rank, 10) || 0 : 0;

  // Filtered results locked strictly to activeSearch parameters
  const filteredResults = (result?.results || []).filter(r => {
    if (!activeSearch) return false;
    if (activeSearch.district !== 'ALL' && r.dist_code !== activeSearch.district) return false;
    if (activeSearch.collegeType !== 'ALL' && r.college_type !== activeSearch.collegeType) return false;
    if (activeSearch.branch !== 'ALL' && r.branch_code !== activeSearch.branch) return false;
    return true;
  });

  const sortedResults = [...filteredResults].sort((a: CollegeResult, b: CollegeResult) => {
    let cmp = 0;
    if (sortBy === 'closing_rank') cmp = a.closing_rank - b.closing_rank;
    else cmp = a.institute_name.localeCompare(b.institute_name);
    return sortOrder === 'asc' ? cmp : -cmp;
  });

  // Recommended colleges (top 3 closest options based on active search parameters)
  const recommendedColleges = [...filteredResults]
    .sort((a, b) => Math.abs(a.closing_rank - activeUserRankNum) - Math.abs(b.closing_rank - activeUserRankNum))
    .slice(0, 3);

  const toggleSort = (field: 'closing_rank' | 'institute_name') => {
    if (sortBy === field) setSortOrder(o => o === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setSortOrder('asc'); }
  };

  const SortIcon = ({ field }: { field: string }) => {
    if (sortBy !== field) return null;
    return sortOrder === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
  };

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Masthead Subhead */}
      <div className="text-center mb-8">
        <div className="micro-label tracking-widest text-[var(--ink-soft)] uppercase mb-1">
          TG EAPCET 2025 TELEMETRY ENGINE
        </div>
        <h1 className="hero-headline text-4xl sm:text-5xl mb-2">
          EAPCET Navigator
        </h1>
        <div className="ticket-divider" />
        <p className="text-xs sm:text-sm text-[var(--ink-soft)] max-w-xl mx-auto">
          Analyze TG EAPCET 2025 rank cutoffs, eligibility margins, and college directories.
        </p>
      </div>

      {/* Summary Header Metrics Row — displayed only after search */}
      {activeSearch && result && (
        <div className="ledger-stats-row grid-cols-3 max-w-3xl mx-auto mb-10">
          <div className="ledger-stat-item">
            <div className="font-mono font-bold text-2xl text-[var(--ink)]">
              {result.summary.total_options}
            </div>
            <div className="micro-label text-[9px] mt-1">
              FOUND OPTIONS
            </div>
          </div>
          <div className="ledger-stat-item">
            <div className="font-mono font-bold text-2xl text-[var(--ink)]">
              {result.summary.unique_colleges}
            </div>
            <div className="micro-label text-[9px] mt-1">
              UNIQUE COLLEGES
            </div>
          </div>
          <div className="ledger-stat-item">
            <div className="font-mono font-bold text-2xl text-[var(--ink)]">
              100%
            </div>
            <div className="micro-label text-[9px] mt-1">
              FINAL PHASE DATA
            </div>
          </div>
        </div>
      )}

      {/* Form Panel: RANK ELIGIBILITY FINDER */}
      <form
        className="form-panel mb-10 max-w-6xl mx-auto"
        onSubmit={handlePredict}
      >
        <div className="section-label mb-4">
          RANK ELIGIBILITY FINDER
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
          <div>
            <label className="block micro-label text-[9px] mb-1 text-[var(--rust-dark)]">
              EAPCET RANK *
            </label>
            <input
              type="number"
              className="w-full font-mono text-xs"
              placeholder="15000"
              value={rank}
              onChange={e => {
                setRank(e.target.value);
                if (validationError) setValidationError('');
              }}
              min={1}
              autoComplete="off"
            />
          </div>
          <div>
            <label className="block micro-label text-[9px] mb-1 text-[var(--rust-dark)]">
              CATEGORY *
            </label>
            <select className="w-full font-mono text-xs" value={category} onChange={e => setCategory(e.target.value)}>
              {CATEGORIES.map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block micro-label text-[9px] mb-1 text-[var(--rust-dark)]">
              GENDER *
            </label>
            <select className="w-full font-mono text-xs" value={gender} onChange={e => setGender(e.target.value)}>
              {GENDERS.map(g => (
                <option key={g.value} value={g.value}>{g.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block micro-label text-[9px] mb-1 text-[var(--rust-dark)]">
              DISTRICT
            </label>
            <select className="w-full font-mono text-xs" value={selectedDistrict} onChange={e => setSelectedDistrict(e.target.value)}>
              <option value="ALL">ALL DISTRICTS</option>
              {districtsList.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block micro-label text-[9px] mb-1 text-[var(--rust-dark)]">
              BRANCH
            </label>
            <select className="w-full font-mono text-xs" value={selectedBranch} onChange={e => setSelectedBranch(e.target.value)}>
              <option value="ALL">ALL BRANCHES</option>
              {branchesList.map(b => (
                <option key={b['BRANCH CODE']} value={b['BRANCH CODE']}>{b['BRANCH CODE']} - {b['BRANCH NAME']}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block micro-label text-[9px] mb-1 text-[var(--rust-dark)]">
              COLLEGE TYPE
            </label>
            <select className="w-full font-mono text-xs" value={selectedCollegeType} onChange={e => setSelectedCollegeType(e.target.value)}>
              <option value="ALL">ALL TYPES</option>
              {collegeTypesList.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Validation Error Message */}
        {validationError && (
          <div className="mb-4 flex items-center gap-2 micro-label text-xs p-2.5 border border-[var(--rust)] bg-[rgba(184,80,46,0.08)] text-[var(--rust-dark)]">
            <AlertCircle size={14} className="flex-shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Outdated Filters Message */}
        {isOutdated && !loading && (
          <div className="mb-4 flex items-center gap-2 micro-label text-xs p-2.5 border border-[var(--mustard)] bg-[rgba(217,119,6,0.08)] text-[var(--ink)]">
            <Info size={14} className="text-[var(--mustard)] flex-shrink-0" />
            <span>Filters have changed. Click <strong>Update Results</strong> to refresh recommendations.</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            className="btn-vintage py-2.5 px-6 text-xs"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                CALCULATING...
              </>
            ) : (
              <>
                <Search size={16} />
                {activeSearch ? (isOutdated ? 'UPDATE RESULTS' : 'RECALCULATE ELIGIBILITY') : 'CALCULATE ELIGIBILITY'}
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 micro-label text-xs p-2 border border-[var(--rust)] bg-[rgba(184,80,46,0.08)] text-[var(--rust-dark)]">
            <AlertCircle size={16} /> {error}
          </div>
        )}
      </form>

      {/* Initial Empty State Container */}
      {!activeSearch && !loading && (
        <div className="form-panel max-w-3xl mx-auto text-center p-10 my-8">
          <Search size={36} className="mx-auto text-[var(--rust)] mb-3 opacity-80" />
          <h3 className="font-serif italic text-xl font-bold text-[var(--ink)] mb-2">
            Ready to Explore Your Options?
          </h3>
          <p className="text-xs sm:text-sm text-[var(--ink-soft)] max-w-lg mx-auto leading-relaxed">
            Enter your EAPCET rank and preferences, then click <strong className="text-[var(--rust-dark)] font-semibold">Calculate Eligibility</strong> to view personalized college recommendations.
          </p>
        </div>
      )}

      {/* Results Header + Legend */}
      {activeSearch && result && (
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-dashed border-[var(--line-strong)] pb-4">
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm font-bold text-[var(--ink)]">
                Found <span className="text-[var(--rust-dark)]">{sortedResults.length}</span> eligible options
              </span>
              <span className="stamp stamp-rust text-[9px]">{sortedResults.length} ELIGIBLE</span>
            </div>

            {/* Status Legend */}
            <div className="flex items-center gap-3 micro-label text-[9px]">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[var(--olive)]"></span> SAFE (&ge;1.20x)</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[var(--mustard)]"></span> MODERATE (1.05x-1.20x)</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[var(--rust)]"></span> REACH (&lt;1.05x)</span>
            </div>
          </div>

          {/* Section: RECOMMENDED OPTIONS */}
          {recommendedColleges.length > 0 && (
            <div className="form-panel mb-10 p-6" id="recommender">
              <div className="section-label mb-3">
                RECOMMENDED RECOMMENDATIONS
              </div>

              <h2 className="font-serif italic text-xl font-bold text-[var(--rust-dark)] mb-2">
                Top Recommended Colleges for Rank {activeUserRankNum.toLocaleString()} ({activeSearch.category} - {activeSearch.gender})
              </h2>
              <p className="text-xs text-[var(--ink-soft)] mb-4">
                Selected based on your admission opportunity profile, branch flexibility, and cutoff margins.
              </p>

              {/* Transparency Note Box */}
              <div className="p-3 border border-[var(--line-strong)] bg-[var(--paper)] text-xs text-[var(--ink-soft)] mb-6 flex items-start gap-2 font-mono text-[11px]">
                <Info size={16} className="text-[var(--rust)] flex-shrink-0 mt-0.5" />
                <div>
                  <strong>Transparency Note:</strong> Recommendations are ordered by how steadily each college matches your rank and key accessible branch opportunities. They are intended to help prioritize counseling options.
                </div>
              </div>

              {/* 3 Featured College Cards Grid */}
              <div className="grid md:grid-cols-3 gap-6">
                {recommendedColleges.map((col, idx) => {
                  const margin = col.closing_rank - activeUserRankNum;
                  return (
                    <div key={`rec-${col.inst_code}-${col.branch_code}-${idx}`} className="result-card flex-col p-5 space-y-4">
                      <div className="flex items-center justify-between border-b border-dashed border-[var(--line-strong)] pb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="stamp stamp-rust text-[9px]">HIGHEST FIT</span>
                          <ChanceBadge rank={activeUserRankNum} closingRank={col.closing_rank} />
                        </div>
                        <div className="micro-label text-[9px] text-[var(--ink-soft)]">
                          CODE: <span className="font-bold text-[var(--ink)]">{col.inst_code}</span>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-serif italic font-bold text-base text-[var(--ink)] mb-1 leading-tight">
                          {col.institute_name}
                        </h3>
                        <div className="micro-label text-[9px] text-[var(--ink-soft)]">
                          {col.place} • {col.dist_code} • {col.affiliated_to || 'JNTUH'}
                        </div>
                      </div>

                      {/* Branch Box */}
                      <div className="p-3 bg-[var(--paper-alt)] border border-[var(--ink)] space-y-1">
                        <div className="font-mono text-xs font-bold text-[var(--rust-dark)]">
                          {col.branch_name} ({col.branch_code})
                        </div>
                        <div className="font-mono text-[10px] text-[var(--olive-deep)] font-bold">
                          +{margin.toLocaleString()} margin
                        </div>
                      </div>

                      {/* Rank Metric */}
                      <div className="grid grid-cols-2 gap-2 text-center font-mono text-xs border-t border-b border-[var(--line)] py-2">
                        <div>
                          <div className="micro-label text-[8px]">CLOSING RANK</div>
                          <div className="font-bold text-[var(--rust-dark)]">{col.closing_rank.toLocaleString()}</div>
                        </div>
                        <div>
                          <div className="micro-label text-[8px]">YOUR RANK</div>
                          <div className="font-bold text-[var(--ink)]">{activeUserRankNum.toLocaleString()}</div>
                        </div>
                      </div>

                      {/* Bullet points */}
                      <div className="space-y-1.5 font-mono text-[10px] text-[var(--ink-soft)]">
                        <div className="flex items-start gap-1">
                          <CheckCircle size={12} className="text-[var(--olive)] flex-shrink-0 mt-0.5" />
                          <span>Closest achievable {col.branch_code} family stream.</span>
                        </div>
                        <div className="flex items-start gap-1">
                          <CheckCircle size={12} className="text-[var(--olive)] flex-shrink-0 mt-0.5" />
                          <span>+{margin.toLocaleString()} ranks buffer above your rank.</span>
                        </div>
                      </div>

                      <button className="btn-vintage btn-vintage--outline w-full justify-center text-[10px] py-1.5">
                        VIEW CUTOFF DETAILS &rarr;
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section: ALL ELIGIBLE ALLOTMENTS GRID (4 columns) */}
          <div className="section-label mb-4">
            ALL ELIGIBLE ALLOTMENT LISTINGS
          </div>

          <div className="flex justify-end mb-4">
            <div className="flex gap-2">
              <button
                className={`pagination-btn text-[10px] py-1 px-3 ${sortBy === 'closing_rank' ? 'active' : ''}`}
                onClick={() => toggleSort('closing_rank')}
              >
                SORT BY RANK <SortIcon field="closing_rank" />
              </button>
              <button
                className={`pagination-btn text-[10px] py-1 px-3 ${sortBy === 'institute_name' ? 'active' : ''}`}
                onClick={() => toggleSort('institute_name')}
              >
                SORT BY COLLEGE <SortIcon field="institute_name" />
              </button>
            </div>
          </div>

          {/* 4-column Card Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
            {sortedResults.map((r: CollegeResult, i: number) => {
              const margin = r.closing_rank - activeUserRankNum;
              return (
                <div key={`${r.inst_code}-${r.branch_code}-${r.category}-${i}`} className="result-card flex-col p-4 justify-between space-y-3">
                  <div>
                    {/* Header bar with Code and Status stamp */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-xs font-bold bg-[var(--paper-alt)] px-1.5 py-0.5 border border-[var(--ink)]">
                        {r.inst_code}
                      </span>
                      <ChanceBadge rank={activeUserRankNum} closingRank={r.closing_rank} />
                    </div>

                    <h3 className="font-serif italic font-bold text-xs text-[var(--ink)] mb-1 leading-snug line-clamp-2">
                      {r.institute_name}
                    </h3>
                    <div className="micro-label text-[9px] text-[var(--ink-soft)] mb-2">
                      {r.place} ({r.dist_code})
                    </div>

                    {/* Branch box */}
                    <div className="p-2 bg-[var(--paper-alt)] border border-[var(--line-strong)] mb-2">
                      <div className="font-mono text-[10px] font-bold text-[var(--rust-dark)]">
                        {r.branch_code}
                      </div>
                      <div className="text-[10px] text-[var(--ink-soft)] truncate">
                        {r.branch_name}
                      </div>
                    </div>
                  </div>

                  {/* Footer Rank + Margin */}
                  <div className="border-t border-dashed border-[var(--line-strong)] pt-2 flex items-center justify-between font-mono text-xs">
                    <div>
                      <div className="micro-label text-[8px]">CUTOFF</div>
                      <div className="font-bold text-[var(--ink)]">{r.closing_rank.toLocaleString()}</div>
                    </div>
                    <div className="text-right">
                      <div className="micro-label text-[8px]">MARGIN</div>
                      <div className="font-bold text-[var(--olive-deep)]">+{margin.toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
