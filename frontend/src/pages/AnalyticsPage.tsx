import { useEffect, useState } from 'react';
import {
  Building2, GitBranch, MapPin, BarChart3, TrendingUp, Award,
  Loader2, Users, GraduationCap, Lightbulb, ArrowRight,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Treemap, LabelList,
} from 'recharts';
import { getFullAnalytics } from '../lib/api';
import type { FullAnalytics } from '../lib/types';

// 1970s Vintage Print Palette
const VINTAGE_COLORS = [
  '#B8502E', // Rust
  '#C6931A', // Mustard
  '#5C6B35', // Olive
  '#8C3B20', // Rust Dark
  '#8F6710', // Mustard Deep
  '#414C22', // Olive Deep
  '#2B2015', // Ink
  '#55452F', // Ink Soft
  '#A04020', // Terracotta
  '#B08010', // Ochre
];

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--paper)',
      border: '2px solid var(--ink)',
      boxShadow: '3px 3px 0 var(--ink)',
      padding: '8px 12px',
      fontFamily: 'var(--font-data)',
      fontSize: '11px',
      color: 'var(--ink)',
    }}>
      <div style={{ fontWeight: 700, borderBottom: '1px dashed var(--line-strong)', paddingBottom: 4, marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: 'var(--ink-soft)' }}>
          {p.name}: <span style={{ color: 'var(--rust-dark)', fontWeight: 700 }}>{p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<FullAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFullAnalytics()
      .then(setAnalytics)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center micro-label text-xs text-[var(--rust)]">
        <div className="text-center">
          <Loader2 size={32} className="animate-spin mx-auto mb-3" />
          <p>calculating analytics via pandas...</p>
        </div>
      </div>
    );
  }

  if (!analytics) return null;

  const { summary, category_distribution, gender_distribution, district_distribution,
    college_type_distribution, top_colleges, top_branches, rank_statistics,
    most_competitive, least_competitive, branch_popularity,
    affiliation_distribution, rank_distribution, branch_competitiveness, key_insights,
    rank_by_category } = analytics;

  // Prepare chart data
  const catData = category_distribution.map(d => ({
    name: d.CATEGORY || d.name || '',
    count: d.count || d.value || 0,
  }));

  const genderData = gender_distribution.map(d => ({
    name: d.GENDER || d.name || '',
    value: d.count || d.value || 0,
  }));

  const distData = district_distribution.slice(0, 15).map(d => ({
    name: d['DIST CODE'] || d.name || '',
    value: d.college_count || d.value || 0,
  }));

  const typeData = college_type_distribution.map(d => ({
    name: d['COLLEGE TYPE'] || d.name || '',
    value: d.college_count || d.value || 0,
  }));

  const topColData = top_colleges.map(d => ({
    name: d['INST CODE'] || '',
    full_name: d['INSTITUTE NAME'] || '',
    branches: d.branch_count || d.value || 0,
  }));

  const topBranchData = top_branches.map(d => ({
    name: d['BRANCH CODE'] || '',
    full_name: d['BRANCH NAME'] || '',
    colleges: d.college_count || d.value || 0,
  }));

  const branchPopData = branch_popularity.slice(0, 15).map(d => ({
    name: d['BRANCH CODE'] || d.branch_code || '',
    full_name: d['BRANCH NAME'] || d.branch_name || '',
    colleges: d.college_count || 0,
    avg_rank: Math.round(d.avg_closing_rank || 0),
  }));

  const affiliationData = affiliation_distribution.map(d => ({
    name: d['AFFILIATED TO'] || d.name || '',
    value: d.college_count || d.value || 0,
  }));

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="section-label mb-2">STATISTICAL AUDIT DASHBOARD</div>
        <h1 className="hero-headline text-3xl sm:text-4xl mb-1">
          statistical analysis &amp; dataset distributions
        </h1>
        <p className="micro-label text-[11px] mt-1 text-[var(--ink-soft)]">
          all metrics generated server-side using python 3.12 &amp; pandas dataframe aggregations.
        </p>
      </div>

      {/* Stats Row — Framed ledger total line */}
      <div className="ledger-stats-row grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 mb-8">
        {[
          { icon: Building2, label: 'INSTITUTIONS', value: summary.total_colleges },
          { icon: GitBranch, label: 'STREAMS', value: summary.total_branches },
          { icon: BarChart3, label: 'DATASET ROWS', value: summary.total_records },
          { icon: MapPin, label: 'DISTRICTS', value: summary.total_districts },
          { icon: Users, label: 'RANK ENTRIES', value: summary.total_rank_entries.toLocaleString() },
          { icon: GraduationCap, label: 'INST TYPES', value: summary.total_college_types },
        ].map(s => (
          <div key={s.label} className="ledger-stat-item">
            <s.icon size={16} className="mx-auto mb-1 text-[var(--rust)]" />
            <div className="font-mono font-bold text-lg text-[var(--ink)]">{s.value}</div>
            <div className="micro-label mt-1 text-[9px]">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Rank Statistics Totals Frame */}
      <div className="form-panel mb-8 p-6">
        <div className="micro-label text-[var(--rust-dark)] mb-3 flex items-center gap-2">
          <TrendingUp size={14} /> OVERALL CUTOFF RANK DISTRIBUTION METRICS
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'AVERAGE CUTOFF', value: Math.round(rank_statistics.avg_closing_rank).toLocaleString() },
            { label: 'MEDIAN CUTOFF', value: Math.round(rank_statistics.median_closing_rank).toLocaleString() },
            { label: 'MIN (MOST COMPETITIVE)', value: rank_statistics.min_closing_rank.toLocaleString() },
            { label: 'MAX (LEAST COMPETITIVE)', value: rank_statistics.max_closing_rank.toLocaleString() },
          ].map(s => (
            <div key={s.label} className="p-3 border border-[var(--ink)] bg-[var(--paper)] text-center">
              <div className="micro-label text-[9px]">{s.label}</div>
              <div className="font-mono font-bold text-xl text-[var(--rust-dark)] mt-1">#{s.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Category Distribution */}
        <div className="chart-frame">
          <div className="chart-frame__title flex items-center gap-2">
            <Award size={14} className="text-[var(--rust)]" /> RESERVATION CATEGORY DISTRIBUTION
          </div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={catData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line-strong)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="var(--rust)">
                  {catData.map((_, i) => (
                    <Cell key={i} fill={VINTAGE_COLORS[i % VINTAGE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gender + Type Pie */}
        <div className="chart-frame">
          <div className="chart-frame__title flex items-center gap-2">
            <Users size={14} className="text-[var(--mustard-deep)]" /> SEAT QUOTA BREAKDOWN (GENDER &amp; TYPE)
          </div>
          <div className="grid grid-cols-2 gap-4" style={{ height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%" cy="50%"
                  innerRadius={35} outerRadius={65}
                  dataKey="value" nameKey="name"
                  stroke="var(--ink)"
                  label={(entry: { name?: string; percent?: number }) => `${entry.name || ''} ${((entry.percent || 0) * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {genderData.map((_, i) => (
                    <Cell key={i} fill={VINTAGE_COLORS[i % VINTAGE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={typeData}
                  cx="50%" cy="50%"
                  innerRadius={35} outerRadius={65}
                  dataKey="value" nameKey="name"
                  stroke="var(--ink)"
                  label={(entry: { name?: string; percent?: number }) => `${entry.name || ''} ${((entry.percent || 0) * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {typeData.map((_, i) => (
                    <Cell key={i} fill={VINTAGE_COLORS[(i + 3) % VINTAGE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* District Distribution */}
        <div className="chart-frame">
          <div className="chart-frame__title flex items-center gap-2">
            <MapPin size={14} className="text-[var(--olive)]" /> COLLEGES COUNT BY DISTRICT CODE (TOP 15)
          </div>
          <div style={{ height: 340 }}>
            <ResponsiveContainer>
              <BarChart data={distData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line-strong)" />
                <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} width={45} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Colleges" fill="var(--mustard)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Branches */}
        <div className="chart-frame">
          <div className="chart-frame__title flex items-center gap-2">
            <GitBranch size={14} className="text-[var(--olive-deep)]" /> ACADEMIC STREAMS OFFERED ACROSS COLLEGES
          </div>
          <div style={{ height: 340 }}>
            <ResponsiveContainer>
              <BarChart data={topBranchData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line-strong)" />
                <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} width={45} />
                <Tooltip content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div style={{ background: 'var(--paper)', border: '2px solid var(--ink)', boxShadow: '3px 3px 0 var(--ink)', padding: '8px 12px', fontFamily: 'var(--font-data)', fontSize: '11px' }}>
                      <div style={{ fontWeight: 700, borderBottom: '1px dashed var(--line-strong)', paddingBottom: 4, marginBottom: 4 }}>{d.full_name}</div>
                      <div style={{ color: 'var(--ink-soft)' }}>Colleges Offering: <span style={{ color: 'var(--rust-dark)', fontWeight: 700 }}>{d.colleges}</span></div>
                    </div>
                  );
                }} />
                <Bar dataKey="colleges" name="Colleges" fill="var(--olive)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Colleges by Branch Count */}
      <div className="chart-frame mb-8">
        <div className="chart-frame__title flex items-center gap-2">
          <Building2 size={14} className="text-[var(--rust-dark)]" /> TOP INSTITUTIONS BY ACADEMIC BRANCH COUNT
        </div>
        <div style={{ height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={topColData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line-strong)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} interval={0} angle={-20} textAnchor="end" height={45} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} />
              <Tooltip content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background: 'var(--paper)', border: '2px solid var(--ink)', boxShadow: '3px 3px 0 var(--ink)', padding: '8px 12px', fontFamily: 'var(--font-data)', fontSize: '11px' }}>
                    <div style={{ fontWeight: 700, borderBottom: '1px dashed var(--line-strong)', paddingBottom: 4, marginBottom: 4 }}>{d.full_name}</div>
                    <div style={{ color: 'var(--ink-soft)' }}>Branches Offered: <span style={{ color: 'var(--rust-dark)', fontWeight: 700 }}>{d.branches}</span></div>
                  </div>
                );
              }} />
              <Bar dataKey="branches" name="Branches">
                {topColData.map((_, i) => (
                  <Cell key={i} fill={VINTAGE_COLORS[i % VINTAGE_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Affiliation Distribution */}
      {affiliationData.length > 0 && (
        <div className="chart-frame mb-8">
          <div className="chart-frame__title flex items-center gap-2">
            <GraduationCap size={14} className="text-[var(--rust)]" /> UNIVERSITY AFFILIATION REGISTER
          </div>
          <div style={{ height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={affiliationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line-strong)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} interval={0} angle={-15} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Colleges" fill="var(--rust)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Branch Popularity Treemap */}
      <div className="chart-frame mb-8">
        <div className="chart-frame__title flex items-center gap-2">
          <BarChart3 size={14} className="text-[var(--mustard-deep)]" /> BRANCH POPULARITY TREEMAP
        </div>
        <div style={{ height: 280 }}>
          <ResponsiveContainer>
            <Treemap
              data={branchPopData.map((d, i) => ({ ...d, fill: VINTAGE_COLORS[i % VINTAGE_COLORS.length] }))}
              dataKey="colleges"
              nameKey="name"
              stroke="var(--ink)"
              content={((props: { x?: number; y?: number; width?: number; height?: number; name?: string; colleges?: number }) => {
                const x = props.x || 0;
                const y = props.y || 0;
                const width = props.width || 0;
                const height = props.height || 0;
                const name = props.name || '';
                const colleges = props.colleges || 0;
                if (width < 45 || height < 25) return <g />;
                const idx = branchPopData.findIndex(d => d.name === name);
                return (
                  <g>
                    <rect x={x} y={y} width={width} height={height}
                      fill={VINTAGE_COLORS[(idx >= 0 ? idx : 0) % VINTAGE_COLORS.length]} stroke="var(--ink)" strokeWidth={1.5} />
                    {width > 55 && height > 35 && (
                      <>
                        <text x={x + width / 2} y={y + height / 2 - 4} textAnchor="middle" fill="var(--paper)" fontSize={11} fontFamily="var(--font-data)" fontWeight={700}>
                          {name}
                        </text>
                        <text x={x + width / 2} y={y + height / 2 + 10} textAnchor="middle" fill="var(--paper-alt)" fontSize={9} fontFamily="var(--font-data)">
                          {colleges} inst
                        </text>
                      </>
                    )}
                  </g>
                );
              }) as unknown as React.ReactElement}
            />
          </ResponsiveContainer>
        </div>
      </div>

      {/* Competitive Colleges Tables */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Most Competitive */}
        <div className="border-2 border-[var(--ink)] bg-[var(--paper)]">
          <div className="bg-[var(--ink)] text-[var(--paper)] p-3 micro-label font-bold flex items-center gap-2">
            <TrendingUp size={14} className="text-[var(--mustard)]" /> MOST COMPETITIVE INSTITUTIONS (LOWEST AVG CUTOFF)
          </div>
          <div className="overflow-x-auto">
            <table className="ledger-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>institution</th>
                  <th>avg cutoff</th>
                  <th>min rank</th>
                </tr>
              </thead>
              <tbody>
                {most_competitive.map((c, i) => (
                  <tr key={i}>
                    <td className="td-number text-[var(--rust-dark)]">#{i + 1}</td>
                    <td>
                      <div className="font-serif italic font-semibold text-xs text-[var(--ink)]">{c['INSTITUTE NAME'] || c.institute_name}</div>
                      <div className="micro-label text-[9px]">{c['INST CODE'] || c.inst_code}</div>
                    </td>
                    <td className="td-number text-[var(--rust-dark)]">#{Math.round(c.avg_closing_rank).toLocaleString()}</td>
                    <td className="td-number text-xs">#{c.min_closing_rank.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Least Competitive */}
        <div className="border-2 border-[var(--ink)] bg-[var(--paper)]">
          <div className="bg-[var(--ink)] text-[var(--paper)] p-3 micro-label font-bold flex items-center gap-2">
            <TrendingUp size={14} className="rotate-180 text-[var(--mustard)]" /> LEAST COMPETITIVE INSTITUTIONS (HIGHEST AVG CUTOFF)
          </div>
          <div className="overflow-x-auto">
            <table className="ledger-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>institution</th>
                  <th>avg cutoff</th>
                  <th>max rank</th>
                </tr>
              </thead>
              <tbody>
                {least_competitive.map((c, i) => (
                  <tr key={i}>
                    <td className="td-number text-[var(--olive-deep)]">#{i + 1}</td>
                    <td>
                      <div className="font-serif italic font-semibold text-xs text-[var(--ink)]">{c['INSTITUTE NAME'] || c.institute_name}</div>
                      <div className="micro-label text-[9px]">{c['INST CODE'] || c.inst_code}</div>
                    </td>
                    <td className="td-number text-[var(--olive-deep)]">#{Math.round(c.avg_closing_rank).toLocaleString()}</td>
                    <td className="td-number text-xs">#{c.max_closing_rank.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          NEW DA PORTFOLIO SECTIONS
          ═══════════════════════════════════════════════════════════════ */}

      {/* Rank Distribution Histogram */}
      <div className="chart-frame mt-8 mb-8">
        <div className="chart-frame__title flex items-center gap-2">
          <BarChart3 size={14} className="text-[var(--rust)]" />
          CLOSING RANK DISTRIBUTION — ALL CATEGORIES &amp; GENDERS
          <span className="micro-label text-[9px] text-[var(--ink-soft)] ml-auto font-normal">
            n = {rank_distribution.reduce((s, b) => s + b.count, 0).toLocaleString()} entries
          </span>
        </div>
        <p className="micro-label text-[10px] text-[var(--ink-soft)] mb-4">
          Histogram of all 19,954 closing rank entries in 15,000-rank buckets. Reveals the shape of seat accessibility across the system.
        </p>
        <div style={{ height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={rank_distribution} margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line-strong)" />
              <XAxis
                dataKey="bucket"
                tick={{ fontSize: 9, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }}
                label={{ value: 'Closing Rank Range', position: 'insideBottom', offset: -12, fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }}
              />
              <YAxis
                tick={{ fontSize: 9, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }}
                label={{ value: 'No. of Entries', angle: -90, position: 'insideLeft', fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }}
              />
              <Tooltip content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                return (
                  <div style={{ background: 'var(--paper)', border: '2px solid var(--ink)', boxShadow: '3px 3px 0 var(--ink)', padding: '8px 12px', fontFamily: 'var(--font-data)', fontSize: '11px' }}>
                    <div style={{ fontWeight: 700, borderBottom: '1px dashed var(--line-strong)', paddingBottom: 4, marginBottom: 4 }}>Rank Range: {label}</div>
                    <div style={{ color: 'var(--ink-soft)' }}>Entries: <span style={{ color: 'var(--rust-dark)', fontWeight: 700 }}>{(payload[0].value as number).toLocaleString()}</span></div>
                    <div style={{ color: 'var(--ink-soft)', fontSize: 9, marginTop: 2 }}>Seat-category combinations in this range</div>
                  </div>
                );
              }} />
              <Bar dataKey="count" name="Entries" radius={[2, 2, 0, 0]}>
                {rank_distribution.map((_, i) => (
                  <Cell key={i} fill={VINTAGE_COLORS[i % VINTAGE_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Average Rank Comparison */}
      <div className="chart-frame mb-8">
        <div className="chart-frame__title flex items-center gap-2">
          <Award size={14} className="text-[var(--mustard-deep)]" />
          AVERAGE CLOSING RANK BY RESERVATION CATEGORY
          <span className="micro-label text-[9px] text-[var(--ink-soft)] ml-auto font-normal">
            Lower rank = more competitive (fewer eligible students)
          </span>
        </div>
        <p className="micro-label text-[10px] text-[var(--ink-soft)] mb-4">
          Compares the average closing rank across all 11 reservation categories. Categories with lower average ranks have fewer eligible applicants — reflecting the reservation policy structure.
        </p>
        <div style={{ height: 320 }}>
          <ResponsiveContainer>
            <BarChart
              data={(rank_by_category || []).map((d: Record<string, string | number | undefined>) => ({
                name: String(d.category ?? d.CATEGORY ?? ''),
                avg: Math.round(Number(d.avg_rank ?? d.avg_closing_rank ?? 0)),
                count: Number(d.count ?? 0),
              })).sort((a: { avg: number }, b: { avg: number }) => a.avg - b.avg)}
              margin={{ top: 10, right: 10, bottom: 20, left: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line-strong)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }}
                label={{ value: 'Category', position: 'insideBottom', offset: -12, fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }}
                tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`}
                label={{ value: 'Avg Closing Rank', angle: -90, position: 'insideLeft', fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} />
              <Tooltip content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background: 'var(--paper)', border: '2px solid var(--ink)', boxShadow: '3px 3px 0 var(--ink)', padding: '8px 12px', fontFamily: 'var(--font-data)', fontSize: '11px' }}>
                    <div style={{ fontWeight: 700, borderBottom: '1px dashed var(--line-strong)', paddingBottom: 4, marginBottom: 4 }}>Category: {label}</div>
                    <div style={{ color: 'var(--ink-soft)' }}>Avg Closing Rank: <span style={{ color: 'var(--rust-dark)', fontWeight: 700 }}>#{d.avg?.toLocaleString()}</span></div>
                    <div style={{ color: 'var(--ink-soft)' }}>Entries: <span style={{ fontWeight: 700 }}>{d.count?.toLocaleString()}</span></div>
                  </div>
                );
              }} />
              <Bar dataKey="avg" name="Avg Closing Rank" radius={[2, 2, 0, 0]}>
                {(rank_by_category || []).map((_: Record<string, string | number | undefined>, i: number) => (
                  <Cell key={i} fill={VINTAGE_COLORS[i % VINTAGE_COLORS.length]} />
                ))}
                <LabelList dataKey="avg" position="top" formatter={(v: unknown) => `${(Number(v) / 1000).toFixed(0)}k`}
                  style={{ fontSize: 8, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Branch Competitiveness */}
      <div className="chart-frame mb-8">
        <div className="chart-frame__title flex items-center gap-2">
          <TrendingUp size={14} className="text-[var(--olive)]" />
          BRANCH COMPETITIVENESS — AVG CLOSING RANK (TOP 20 BRANCHES)
          <span className="micro-label text-[9px] text-[var(--ink-soft)] ml-auto font-normal">
            Sorted ascending — lower rank = harder to get in
          </span>
        </div>
        <p className="micro-label text-[10px] text-[var(--ink-soft)] mb-4">
          Average closing rank per branch across all categories and genders. A lower average rank means fewer students are eligible — indicating higher competition. Distinct from popularity (which counts colleges offering the branch).
        </p>
        <div style={{ height: Math.max(340, (branch_competitiveness || []).length * 22) }}>
          <ResponsiveContainer>
            <BarChart
              data={(branch_competitiveness || []).map(d => ({
                name: d.branch_code,
                full_name: d.branch_name,
                avg: d.avg_closing_rank,
                colleges: d.entry_count,
              }))}
              layout="vertical"
              margin={{ top: 5, right: 80, bottom: 10, left: 45 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line-strong)" />
              <XAxis type="number" tick={{ fontSize: 9, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }}
                tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`}
                label={{ value: 'Avg Closing Rank →', position: 'insideBottom', offset: -5, fontSize: 10, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} width={42} />
              <Tooltip content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background: 'var(--paper)', border: '2px solid var(--ink)', boxShadow: '3px 3px 0 var(--ink)', padding: '8px 12px', fontFamily: 'var(--font-data)', fontSize: '11px', maxWidth: 260 }}>
                    <div style={{ fontWeight: 700, borderBottom: '1px dashed var(--line-strong)', paddingBottom: 4, marginBottom: 4 }}>{d.full_name}</div>
                    <div style={{ color: 'var(--ink-soft)' }}>Avg Closing Rank: <span style={{ color: 'var(--rust-dark)', fontWeight: 700 }}>#{d.avg?.toLocaleString()}</span></div>
                    <div style={{ color: 'var(--ink-soft)', fontSize: 9 }}>(across all categories &amp; genders)</div>
                  </div>
                );
              }} />
              <Bar dataKey="avg" name="Avg Closing Rank" radius={[0, 2, 2, 0]}>
                {(branch_competitiveness || []).map((_: { branch_code: string }, i: number) => (
                  <Cell key={i} fill={VINTAGE_COLORS[i % VINTAGE_COLORS.length]} />
                ))}
                <LabelList dataKey="avg" position="right"
                  formatter={(v: unknown) => `${(Number(v) / 1000).toFixed(0)}k`}
                  style={{ fontSize: 8, fill: 'var(--ink-soft)', fontFamily: 'var(--font-data)' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Key Analytical Insights */}
      {(key_insights || []).length > 0 && (
        <div className="mb-8">
          <div className="section-label mb-4 flex items-center gap-2">
            <Lightbulb size={14} className="text-[var(--mustard)]" /> KEY ANALYTICAL INSIGHTS
          </div>
          <p className="micro-label text-[10px] text-[var(--ink-soft)] mb-5">
            All figures computed server-side via Pandas aggregations from the raw dataset. No values are hardcoded or estimated.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {key_insights.map(insight => (
              <div key={insight.id} className="form-panel p-5 space-y-2 border-l-4 border-[var(--rust)]">
                <div className="micro-label text-[9px] text-[var(--rust-dark)] uppercase tracking-widest">
                  {insight.label}
                </div>
                <div className="font-mono font-bold text-sm text-[var(--ink)] leading-snug">
                  {insight.value}
                </div>
                <div className="micro-label text-[10px] text-[var(--ink-soft)] leading-relaxed">
                  {insight.detail}
                </div>
                <div className="flex items-center gap-1 micro-label text-[9px] text-[var(--rust)] pt-1">
                  <ArrowRight size={10} /> derived from live dataset
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
