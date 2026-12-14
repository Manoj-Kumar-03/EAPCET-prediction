import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search, ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  Filter, X, Loader2, Building2, ArrowLeft,
  Sparkles
} from 'lucide-react';
import {
  browseColleges,
  getCollegeDetail,
  getCategories,
  getDistricts,
  getCollegeTypes,
  getBranches,
} from '../lib/api';
import type {
  GroupedCollege,
  PaginatedGroupedCollegeResponse,
  CollegeDetail,
  BrowseParams,
  BranchOption,
} from '../lib/types';

export default function BrowsePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCollegeCode = searchParams.get('college_code') || '';
  const urlQ = searchParams.get('q') || '';

  // Active view state
  const [selectedCollegeCode, setSelectedCollegeCode] = useState<string>(urlCollegeCode);
  const [collegeDetail, setCollegeDetail] = useState<CollegeDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'branches' | 'statistics' | 'analytics' | 'recommendations'>('branches');
  const [expandedBranchCode, setExpandedBranchCode] = useState<string | null>(null);
  const [branchSearchQ, setBranchSearchQ] = useState('');

  // Level 1 state
  const [data, setData] = useState<PaginatedGroupedCollegeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);

  // Level 1 filter inputs
  const [searchQ, setSearchQ] = useState(urlQ);
  const [district, setDistrict] = useState('');
  const [collegeType, setCollegeType] = useState('');
  const [selectedBranchCode, setSelectedBranchCode] = useState('');
  const [minRank, setMinRank] = useState('');
  const [maxRank, setMaxRank] = useState('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('institute_name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Lookups
  const [, setCategories] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [collegeTypes, setCollegeTypes] = useState<string[]>([]);
  const [branches, setBranches] = useState<BranchOption[]>([]);

  useEffect(() => {
    getCategories().then(setCategories).catch(console.error);
    getDistricts().then(setDistricts).catch(console.error);
    getCollegeTypes().then(setCollegeTypes).catch(console.error);
    getBranches().then(setBranches).catch(console.error);
  }, []);

  // Sync state with URL params
  useEffect(() => {
    const code = searchParams.get('college_code') || '';
    setSelectedCollegeCode(code);
  }, [searchParams]);

  // Fetch Level 1 grouped college listing
  const fetchGroupedColleges = useCallback(async () => {
    setLoading(true);
    const params: BrowseParams = {
      page,
      page_size: 15,
      sort_by: sortBy,
      order: sortOrder,
    };
    if (searchQ) params.q = searchQ;
    if (district) params.district = district;
    if (collegeType) params.college_type = collegeType;
    if (selectedBranchCode) params.branch_code = selectedBranchCode;
    if (minRank) params.min_rank = parseInt(minRank);
    if (maxRank) params.max_rank = parseInt(maxRank);

    try {
      const result = await browseColleges(params);
      setData(result);
    } catch (err) {
      console.error('Failed to fetch colleges:', err);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, sortOrder, searchQ, district, collegeType, selectedBranchCode, minRank, maxRank]);

  useEffect(() => {
    if (!selectedCollegeCode) {
      fetchGroupedColleges();
    }
  }, [selectedCollegeCode, fetchGroupedColleges]);

  // Fetch Level 2 College Detail when selectedCollegeCode is set
  useEffect(() => {
    if (selectedCollegeCode) {
      setDetailLoading(true);
      getCollegeDetail(selectedCollegeCode)
        .then(detail => {
          setCollegeDetail(detail);
          if (detail.branches && detail.branches.length > 0) {
            setExpandedBranchCode(detail.branches[0].branch_code);
          }
        })
        .catch(err => {
          console.error('Failed to fetch college detail:', err);
          setCollegeDetail(null);
        })
        .finally(() => {
          setDetailLoading(false);
        });
    } else {
      setCollegeDetail(null);
    }
  }, [selectedCollegeCode]);

  const handleOpenCollege = (code: string) => {
    setSelectedCollegeCode(code);
    const newParams = new URLSearchParams(searchParams);
    newParams.set('college_code', code);
    setSearchParams(newParams);
  };

  const handleBackToCollegeList = () => {
    setSelectedCollegeCode('');
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('college_code');
    setSearchParams(newParams);
  };

  const handleSearch = () => {
    setPage(1);
    fetchGroupedColleges();
  };

  const clearFilters = () => {
    setSearchQ('');
    setDistrict('');
    setCollegeType('');
    setSelectedBranchCode('');
    setMinRank('');
    setMaxRank('');
    setPage(1);
  };

  const toggleSort = (col: string) => {
    if (sortBy === col) {
      setSortOrder(o => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(col);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const SortIcon = ({ field }: { field: string }) => {
    if (sortBy !== field) return <span className="opacity-40 ml-1"><ChevronUp size={10} className="inline" /></span>;
    return sortOrder === 'asc' ? (
      <ChevronUp size={10} className="inline ml-1 text-[var(--mustard)]" />
    ) : (
      <ChevronDown size={10} className="inline ml-1 text-[var(--mustard)]" />
    );
  };

  const activeFilterCount = [district, collegeType, selectedBranchCode, minRank, maxRank].filter(Boolean).length;

  /* ═══════════════════════════════════════════════════════════════
     LEVEL 2: COLLEGE DETAILS VIEW
     ═══════════════════════════════════════════════════════════════ */
  if (selectedCollegeCode) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Navigation Bar */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={handleBackToCollegeList}
            className="btn-vintage btn-vintage--outline py-2 px-4 text-xs flex items-center gap-2"
          >
            <ArrowLeft size={14} />
            return to college register
          </button>
          <div className="micro-label text-[10px] text-[var(--ink-soft)]">
            INSTITUTION CODE: <span className="text-[var(--rust-dark)] font-bold">{selectedCollegeCode}</span>
          </div>
        </div>

        {detailLoading ? (
          <div className="py-24 text-center micro-label text-xs text-[var(--rust)] flex items-center justify-center gap-2">
            <Loader2 size={24} className="animate-spin" /> retrieving institution dossier...
          </div>
        ) : collegeDetail ? (
          <div>
            {/* Header Masthead */}
            <div className="form-panel mb-8 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-2 border-b border-dashed border-[var(--line-strong)] pb-3">
                <div className="flex items-center gap-2">
                  <span className="stamp stamp-rust">{collegeDetail.overview.college_type}</span>
                  <span className="stamp stamp-olive">{collegeDetail.overview.coed}</span>
                  {collegeDetail.overview.affiliated_to && (
                    <span className="stamp stamp-mustard">{collegeDetail.overview.affiliated_to}</span>
                  )}
                </div>
                <span className="micro-label text-[10px]">
                  DISTRICT: <span className="font-bold text-[var(--ink)]">{collegeDetail.overview.dist_code}</span> • {collegeDetail.overview.place}
                </span>
              </div>

              <h1 className="font-serif italic font-bold text-2xl sm:text-4xl text-[var(--ink)] mb-2 leading-tight">
                {collegeDetail.overview.institute_name}
              </h1>

              {/* Ledger Summary Stats Row — Branch Attributed Cutoffs */}
              <div className="ledger-stats-row grid-cols-1 sm:grid-cols-3 mt-6">
                <div className="ledger-stat-item">
                  <div className="font-mono font-bold text-2xl text-[var(--ink)]">
                    {collegeDetail.overview.total_branches}
                  </div>
                  <div className="micro-label text-[9px] mt-1 text-[var(--ink-soft)]">
                    ACADEMIC BRANCHES OFFERED
                  </div>
                </div>
                <div className="ledger-stat-item">
                  <div className="font-mono font-bold text-lg text-[var(--rust-dark)] truncate px-2">
                    {collegeDetail.overview.hardest_branch.branch_code} — {collegeDetail.overview.hardest_branch.closing_rank.toLocaleString()}
                  </div>
                  <div className="micro-label text-[9px] mt-1 text-[var(--rust-dark)] font-bold">
                    HARDEST: {collegeDetail.overview.hardest_branch.branch_name}
                  </div>
                </div>
                <div className="ledger-stat-item">
                  <div className="font-mono font-bold text-lg text-[var(--olive-deep)] truncate px-2">
                    {collegeDetail.overview.easiest_branch.branch_code} — {collegeDetail.overview.easiest_branch.closing_rank.toLocaleString()}
                  </div>
                  <div className="micro-label text-[9px] mt-1 text-[var(--olive-deep)] font-bold">
                    EASIEST: {collegeDetail.overview.easiest_branch.branch_name}
                  </div>
                </div>
              </div>
            </div>

            {/* Ticket Stub Tabs Navigation */}
            <div className="ticket-tabs mb-6 overflow-x-auto">
              {[
                { id: 'branches', label: 'Branches & Cutoff Matrix' },
                { id: 'overview', label: 'Overview & Profile' },
                { id: 'statistics', label: 'Category Census' },
                { id: 'analytics', label: 'Competitive Analytics' },
                { id: 'recommendations', label: 'Cutoff Guidance' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`ticket-tab ${activeTab === tab.id ? 'active' : ''}`}
                >
                  {tab.label}
                  {activeTab === tab.id && <span className="ticket-tab-punch" />}
                </button>
              ))}
            </div>

            {/* TAB CONTENT */}

            {/* 1. BRANCHES & CUTOFF MATRIX TAB */}
            {activeTab === 'branches' && (
              <div className="space-y-6">
                <div className="form-panel p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-2 micro-label text-xs">
                    <Building2 size={16} className="text-[var(--rust)]" />
                    <span>INSTITUTIONAL BRANCH DIRECTORY ({collegeDetail.branches.length} STREAMS)</span>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-soft)]" />
                    <input
                      type="text"
                      className="w-full pl-9 py-1.5 font-mono text-xs"
                      placeholder="Filter branch name or code..."
                      value={branchSearchQ}
                      onChange={e => setBranchSearchQ(e.target.value)}
                    />
                  </div>
                </div>

                {/* Branches Table */}
                <div className="border-2 border-[var(--ink)] bg-[var(--paper)] overflow-hidden">
                  <table className="ledger-table">
                    <thead>
                      <tr>
                        <th className="min-w-[240px]">Branch Code &amp; Title</th>
                        <th>Available Categories</th>
                        <th>Hardest Cutoff</th>
                        <th>Easiest Cutoff</th>
                        <th>Quota Categories</th>
                        <th className="w-16 text-center">Matrix</th>
                      </tr>
                    </thead>
                    <tbody>
                      {collegeDetail.branches
                        .filter(b => !branchSearchQ || b.branch_name.toLowerCase().includes(branchSearchQ.toLowerCase()) || b.branch_code.toLowerCase().includes(branchSearchQ.toLowerCase()))
                        .flatMap(branch => {
                          const isExpanded = expandedBranchCode === branch.branch_code;
                          const matrix = collegeDetail.cutoff_matrix.find(m => m.branch_code === branch.branch_code);

                          const masterRow = (
                            <tr
                              key={branch.branch_code}
                              onClick={() => setExpandedBranchCode(isExpanded ? null : branch.branch_code)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setExpandedBranchCode(isExpanded ? null : branch.branch_code);
                                }
                              }}
                              tabIndex={0}
                              className={`cursor-pointer transition-colors duration-150 ${isExpanded
                                  ? 'bg-[var(--paper-deep)] border-l-4 border-[var(--rust)]'
                                  : 'hover:bg-[var(--paper-deep)]'
                                }`}
                            >
                              <td>
                                <div className="flex items-center gap-2.5">
                                  <span className={`text-[var(--rust)] transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}>
                                    <ChevronRight size={16} />
                                  </span>
                                  <div>
                                    <div className="font-mono font-bold text-xs text-[var(--rust-dark)]">
                                      {branch.branch_code}
                                    </div>
                                    <div className="text-xs font-semibold text-[var(--ink)]">
                                      {branch.branch_name}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <div className="flex flex-wrap gap-1">
                                  {branch.available_categories.slice(0, 5).map(cat => (
                                    <span key={cat} className="stamp stamp-ink text-[8px]">{cat}</span>
                                  ))}
                                  {branch.available_categories.length > 5 && (
                                    <span className="micro-label text-[9px]">+{branch.available_categories.length - 5}</span>
                                  )}
                                </div>
                              </td>
                              <td className="td-number font-mono text-xs text-[var(--rust-dark)]">
                                {branch.hardest_cutoff.toLocaleString()} <span className="micro-label text-[9px]">({branch.hardest_category})</span>
                              </td>
                              <td className="td-number font-mono text-xs text-[var(--olive-deep)]">
                                {branch.easiest_cutoff.toLocaleString()} <span className="micro-label text-[9px]">({branch.easiest_category})</span>
                              </td>
                              <td>
                                <div className="flex gap-1">
                                  {branch.has_boys && <span className="stamp stamp-rust text-[8px]">BOYS</span>}
                                  {branch.has_girls && <span className="stamp stamp-olive text-[8px]">GIRLS</span>}
                                </div>
                              </td>
                              <td className="text-center">
                                <span className="micro-label text-[9px] text-[var(--rust-dark)] font-bold">
                                  {isExpanded ? '▲' : '▼'}
                                </span>
                              </td>
                            </tr>
                          );

                          if (!isExpanded || !matrix) return [masterRow];

                          const detailRow = (
                            <tr key={`${branch.branch_code}-matrix`} className="bg-[var(--paper-alt)]">
                              <td colSpan={6} className="p-4 border-b-2 border-[var(--ink)]">
                                <div className="bg-[var(--paper)] border-2 border-[var(--rust)] p-4">
                                  <div className="flex items-center justify-between border-b border-dashed border-[var(--line-strong)] pb-2 mb-3">
                                    <div className="section-label text-[10px]">
                                      COMPLETE CATEGORY-WISE CUTOFF MATRIX • {branch.branch_code} ({branch.branch_name})
                                    </div>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setExpandedBranchCode(null);
                                      }}
                                      className="micro-label text-[10px] text-[var(--rust)] hover:underline flex items-center gap-1"
                                    >
                                      <X size={12} /> collapse matrix
                                    </button>
                                  </div>

                                  <div className="border border-[var(--ink)] overflow-hidden bg-[var(--paper)]">
                                    <table className="ledger-table">
                                      <thead>
                                        <tr>
                                          <th>Reservation Category</th>
                                          <th>Boys Closing Rank</th>
                                          <th>Girls Closing Rank</th>
                                          <th>Allocation Pool / Notes</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {matrix.rows.map(row => (
                                          <tr key={row.category}>
                                            <td>
                                              <span className="stamp stamp-rust text-[10px] font-bold">{row.category}</span>
                                            </td>
                                            <td className="td-number font-mono text-sm">
                                              {row.boys_rank ? (
                                                <span className="text-[var(--ink)]">{row.boys_rank.toLocaleString()}</span>
                                              ) : (
                                                <span className="text-[var(--ink-soft)] opacity-40">—</span>
                                              )}
                                            </td>
                                            <td className="td-number font-mono text-sm">
                                              {row.girls_rank ? (
                                                <span className="text-[var(--rust-dark)]">{row.girls_rank.toLocaleString()}</span>
                                              ) : (
                                                <span className="text-[var(--ink-soft)] opacity-40">—</span>
                                              )}
                                            </td>
                                            <td>
                                              <span className="micro-label text-[10px] text-[var(--ink-soft)]">
                                                {row.notes}
                                              </span>
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          );

                          return [masterRow, detailRow];
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 2. OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="form-panel p-6 space-y-6">
                <div className="section-label mb-2">INSTITUTIONAL OVERVIEW</div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-serif italic font-bold text-lg text-[var(--ink)] border-b border-[var(--line-strong)] pb-2">
                      College Metadata
                    </h3>
                    <div className="font-mono text-xs space-y-2">
                      <div className="flex justify-between py-1 border-b border-dashed border-[var(--line)]">
                        <span className="text-[var(--ink-soft)]">Institute Code:</span>
                        <span className="font-bold text-[var(--rust-dark)]">{collegeDetail.overview.inst_code}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-dashed border-[var(--line)]">
                        <span className="text-[var(--ink-soft)]">Institution Type:</span>
                        <span className="font-bold">{collegeDetail.overview.college_type}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-dashed border-[var(--line)]">
                        <span className="text-[var(--ink-soft)]">District Code:</span>
                        <span className="font-bold">{collegeDetail.overview.dist_code} ({collegeDetail.overview.place})</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-dashed border-[var(--line)]">
                        <span className="text-[var(--ink-soft)]">Gender Policy:</span>
                        <span className="font-bold">{collegeDetail.overview.coed}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-dashed border-[var(--line)]">
                        <span className="text-[var(--ink-soft)]">Affiliated University:</span>
                        <span className="font-bold">{collegeDetail.overview.affiliated_to || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-serif italic font-bold text-lg text-[var(--ink)] border-b border-[var(--line-strong)] pb-2">
                      Academic &amp; Cutoff Boundary Highlights
                    </h3>
                    <div className="p-4 bg-[var(--paper)] border border-[var(--ink)] space-y-3 font-mono text-xs">
                      <div>
                        <div className="micro-label text-[9px] text-[var(--rust-dark)]">MOST COMPETITIVE STREAM</div>
                        <div className="font-bold text-sm text-[var(--ink)]">
                          {collegeDetail.overview.hardest_branch.branch_code} — {collegeDetail.overview.hardest_branch.branch_name}
                        </div>
                        <div className="text-[11px] text-[var(--rust-dark)] font-bold">
                          Cutoff Rank: {collegeDetail.overview.hardest_branch.closing_rank.toLocaleString()} ({collegeDetail.overview.hardest_branch.category} - {collegeDetail.overview.hardest_branch.gender})
                        </div>
                      </div>
                      <div className="border-t border-dashed border-[var(--line-strong)] pt-2">
                        <div className="micro-label text-[9px] text-[var(--olive-deep)]">LEAST COMPETITIVE STREAM</div>
                        <div className="font-bold text-sm text-[var(--ink)]">
                          {collegeDetail.overview.easiest_branch.branch_code} — {collegeDetail.overview.easiest_branch.branch_name}
                        </div>
                        <div className="text-[11px] text-[var(--olive-deep)] font-bold">
                          Cutoff Rank: {collegeDetail.overview.easiest_branch.closing_rank.toLocaleString()} ({collegeDetail.overview.easiest_branch.category} - {collegeDetail.overview.easiest_branch.gender})
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. STATISTICS TAB — CATEGORY CENSUS */}
            {activeTab === 'statistics' && (
              <div className="form-panel p-6 space-y-4">
                <div className="section-label mb-2">CATEGORY CENSUS &amp; ALLOTMENT DISTRIBUTION</div>
                <p className="text-xs text-[var(--ink-soft)] mb-4">
                  Breakdown of closing rank boundaries and total allotment entries across reservation categories in this institution.
                </p>
                <div className="border border-[var(--ink)] bg-[var(--paper)] overflow-hidden">
                  <table className="ledger-table">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Highest Cutoff (Min Rank)</th>
                        <th>Lowest Cutoff (Max Rank)</th>
                        <th>Total Allotment Entries</th>
                      </tr>
                    </thead>
                    <tbody>
                      {collegeDetail.statistics.map(stat => (
                        <tr key={stat.category}>
                          <td><span className="stamp stamp-rust text-[10px]">{stat.category}</span></td>
                          <td className="td-number font-mono text-sm text-[var(--rust-dark)]">{stat.min_rank.toLocaleString()}</td>
                          <td className="td-number font-mono text-sm text-[var(--olive-deep)]">{stat.max_rank.toLocaleString()}</td>
                          <td className="font-mono text-sm font-bold">{stat.count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 4. ANALYTICS TAB */}
            {activeTab === 'analytics' && (
              <div className="form-panel p-6 space-y-6">
                <div className="section-label mb-2">COMPETITIVE ANALYTICS</div>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="chart-frame">
                    <div className="chart-frame__title">RANK SPAN BOUNDARY</div>
                    <div className="font-mono font-bold text-3xl text-[var(--rust-dark)]">
                      {collegeDetail.analytics.rank_span.toLocaleString()}
                    </div>
                    <div className="micro-label text-[9px] mt-2">RANKS DIFFERENCE BETWEEN HARDEST &amp; EASIEST BRANCHES</div>
                  </div>
                  <div className="chart-frame">
                    <div className="chart-frame__title">TOTAL ALLOTMENT DATA POINTS</div>
                    <div className="font-mono font-bold text-3xl text-[var(--ink)]">
                      {collegeDetail.analytics.total_cutoff_entries}
                    </div>
                    <div className="micro-label text-[9px] mt-2">RECORDED CATEGORY-GENDER CUTOFF ENTRIES</div>
                  </div>
                  <div className="chart-frame">
                    <div className="chart-frame__title">ACADEMIC OFFERINGS</div>
                    <div className="font-mono font-bold text-3xl text-[var(--olive-deep)]">
                      {collegeDetail.analytics.branch_count}
                    </div>
                    <div className="micro-label text-[9px] mt-2">SPECIALIZED ENGINEERING BRANCHES</div>
                  </div>
                </div>
              </div>
            )}

            {/* 5. RECOMMENDATIONS TAB */}
            {activeTab === 'recommendations' && (
              <div className="form-panel p-6 space-y-4">
                <div className="section-label mb-2">CUTOFF GUIDANCE &amp; STRATEGY</div>
                <div className="space-y-3">
                  {collegeDetail.recommendations.map((rec, idx) => (
                    <div key={idx} className="p-4 bg-[var(--paper)] border border-[var(--ink)] flex items-start gap-3">
                      <Sparkles size={18} className="text-[var(--rust)] flex-shrink-0 mt-0.5" />
                      <div className="font-mono text-xs text-[var(--ink)] leading-relaxed">
                        {rec}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="form-panel p-8 text-center micro-label text-xs text-[var(--rust)]">
            Institution details not found.
          </div>
        )}
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════
     LEVEL 1: BROWSE COLLEGES LISTING VIEW (1 ROW = 1 COLLEGE)
     ═══════════════════════════════════════════════════════════════ */
  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="section-label mb-2">MASTER ALLOTMENT EXPLORER • INSTITUTION DIRECTORY</div>
        <h1 className="hero-headline text-3xl sm:text-4xl mb-1">
          browse historical last rank statement
        </h1>
        <p className="micro-label text-[11px] mt-1 text-[var(--ink-soft)]">
          explore engineering colleges by institution. select any college to inspect branch-wise cutoff matrices.
        </p>
      </div>

      {/* Search Bar + Filter Toggle */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-soft)]" />
          <input
            type="text"
            className="w-full pl-10 font-mono text-xs"
            placeholder="Search college name, inst code, place, or branch offered..."
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <button
          className="btn-vintage btn-vintage--outline py-2 px-4 text-xs"
          onClick={() => setFilterOpen(!filterOpen)}
        >
          <Filter size={14} /> filters
          {activeFilterCount > 0 && (
            <span className="ml-1 bg-[var(--rust)] text-[var(--paper)] text-[10px] font-mono font-bold px-1.5 py-0.2">
              [{activeFilterCount}]
            </span>
          )}
        </button>
      </div>

      {/* Filter Panel */}
      {filterOpen && (
        <div className="form-panel mb-6">
          <div className="flex items-center justify-between mb-4 border-b border-dashed border-[var(--line-strong)] pb-2">
            <span className="micro-label text-[var(--rust-dark)]">
              COLLEGE FILTER PARAMETERS
            </span>
            <button className="micro-label text-[10px] text-[var(--rust)] flex items-center gap-1 hover:underline" onClick={clearFilters}>
              <X size={12} /> clear all filters
            </button>
          </div>
          <div className="grid sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <select className="font-mono text-xs" value={district} onChange={e => { setDistrict(e.target.value); setPage(1); }}>
              <option value="">all districts</option>
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select className="font-mono text-xs" value={collegeType} onChange={e => { setCollegeType(e.target.value); setPage(1); }}>
              <option value="">all inst types</option>
              {collegeTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select className="font-mono text-xs" value={selectedBranchCode} onChange={e => { setSelectedBranchCode(e.target.value); setPage(1); }}>
              <option value="">offering branch...</option>
              {branches.map(b => <option key={b['BRANCH CODE']} value={b['BRANCH CODE']}>{b['BRANCH CODE']} - {b['BRANCH NAME']}</option>)}
            </select>
            <input
              type="number" className="font-mono text-xs" placeholder="min cutoff rank"
              value={minRank} onChange={e => { setMinRank(e.target.value); setPage(1); }}
            />
            <input
              type="number" className="font-mono text-xs" placeholder="max cutoff rank"
              value={maxRank} onChange={e => { setMaxRank(e.target.value); setPage(1); }}
            />
          </div>
        </div>
      )}

      {/* Results Count Banner */}
      <div className="flex items-center justify-between mb-3 micro-label text-[11px]">
        <span>
          {data ? `TOTAL INSTITUTIONS: ${data.total.toLocaleString()}` : 'loading ledger...'}
          {data && ` • PAGE ${data.page} OF ${data.total_pages}`}
        </span>
      </div>

      {/* Level 1 Data Table — 1 Row = 1 College */}
      <div className="border-2 border-[var(--ink)] overflow-hidden mb-6 bg-[var(--paper)]">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-20 micro-label text-xs text-[var(--rust)]">
              <Loader2 size={24} className="animate-spin mr-2" /> grouping pandas college ledger...
            </div>
          ) : data && data.data.length > 0 ? (
            <table className="ledger-table">
              <thead>
                <tr>
                  <th onClick={() => toggleSort('institute_name')} className="min-w-[320px]">
                    College Name &amp; Code <SortIcon field="institute_name" />
                  </th>
                  <th onClick={() => toggleSort('dist_code')}>
                    District <SortIcon field="dist_code" />
                  </th>
                  <th onClick={() => toggleSort('college_type')}>
                    Type <SortIcon field="college_type" />
                  </th>
                  <th onClick={() => toggleSort('total_branches')}>
                    Branches <SortIcon field="total_branches" />
                  </th>
                  <th onClick={() => toggleSort('hardest_closing_rank')}>
                    Hardest Cutoff <SortIcon field="hardest_closing_rank" />
                  </th>
                  <th onClick={() => toggleSort('easiest_closing_rank')}>
                    Easiest Cutoff <SortIcon field="easiest_closing_rank" />
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((c: GroupedCollege) => (
                  <tr
                    key={c.inst_code}
                    onClick={() => handleOpenCollege(c.inst_code)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleOpenCollege(c.inst_code);
                      }
                    }}
                    tabIndex={0}
                    className="cursor-pointer hover:bg-[var(--paper-deep)] transition-colors duration-150 group"
                  >
                    <td>
                      <div className="font-serif italic font-semibold text-sm text-[var(--ink)] group-hover:text-[var(--rust)] transition-colors">
                        {c.institute_name}
                      </div>
                      <div className="micro-label text-[10px] mt-0.5">
                        CODE: <span className="text-[var(--rust-dark)] font-bold">{c.inst_code}</span> • {c.place}
                        {c.affiliated_to && ` • ${c.affiliated_to}`}
                      </div>
                    </td>
                    <td className="font-mono text-xs font-bold">{c.dist_code}</td>
                    <td>
                      <span className={`stamp ${c.college_type === 'PVT' ? 'stamp-rust' : c.college_type === 'GOV' ? 'stamp-olive' : 'stamp-mustard'} text-[9px]`}>
                        {c.college_type}
                      </span>
                    </td>
                    <td>
                      <span className="font-mono text-xs font-bold">{c.total_branches}</span>
                    </td>
                    <td>
                      <div className="font-mono font-bold text-xs text-[var(--rust-dark)]">
                        Hardest: {c.hardest_branch_code} — {c.hardest_closing_rank.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-[var(--ink-soft)] truncate max-w-[160px]">
                        {c.hardest_branch_name}
                      </div>
                    </td>
                    <td>
                      <div className="font-mono font-bold text-xs text-[var(--olive-deep)]">
                        Easiest: {c.easiest_branch_code} — {c.easiest_closing_rank.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-[var(--ink-soft)] truncate max-w-[160px]">
                        {c.easiest_branch_name}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="py-16 text-center micro-label text-xs">
              no institutions found in register. try clearing filters.
            </div>
          )}
        </div>
      </div>

      {/* Pagination Buttons */}
      {data && data.total_pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            className="pagination-btn"
            disabled={page <= 1}
            onClick={() => setPage(p => p - 1)}
          >
            <ChevronLeft size={14} className="inline mr-1" /> PREV
          </button>

          {Array.from({ length: Math.min(5, data.total_pages) }, (_, i) => {
            let pageNum: number;
            if (data.total_pages <= 5) {
              pageNum = i + 1;
            } else if (page <= 3) {
              pageNum = i + 1;
            } else if (page >= data.total_pages - 2) {
              pageNum = data.total_pages - 4 + i;
            } else {
              pageNum = page - 2 + i;
            }
            return (
              <button
                key={pageNum}
                className={`pagination-btn ${page === pageNum ? 'active' : ''}`}
                onClick={() => setPage(pageNum)}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            className="pagination-btn"
            disabled={page >= (data?.total_pages || 1)}
            onClick={() => setPage(p => p + 1)}
          >
            NEXT <ChevronRight size={14} className="inline ml-1" />
          </button>
        </div>
      )}
    </div>
  );
}
