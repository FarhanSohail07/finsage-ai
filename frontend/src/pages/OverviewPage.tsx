import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Cpu,
  FileText,
  Layers,
  Loader2,
  Scale,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { loadSampleDocuments } from '../services/api';
import type { DashboardOverview, DocumentSummary, FinancialMetric, NavTab } from '../types/financial';

interface OverviewPageProps {
  overview: DashboardOverview;
  onInspectDocument: (docId: number, targetPage?: number) => void;
  onNavigate: (tab: NavTab) => void;
  onSamplesLoaded: () => void;
}

const METRIC_ICONS: Record<string, typeof TrendingUp> = {
  revenue: TrendingUp,
  expenses: FileText,
  net_income: Building2,
  total_assets: Layers,
  total_liabilities: Scale,
  cash_flow: Wallet,
};

function formatMillions(val: number | null | undefined): string {
  if (val === null || val === undefined) return '—';
  return `$${val.toLocaleString('en-US', { maximumFractionDigits: 1 })}M`;
}

export function OverviewPage({
  overview,
  onInspectDocument,
  onNavigate,
  onSamplesLoaded,
}: OverviewPageProps) {
  const [selectedDocId, setSelectedDocId] = useState<number>(overview.documents[0]?.id ?? 0);
  const [selectedMetricKey, setSelectedMetricKey] = useState<string>('revenue');
  const [chartMode, setChartMode] = useState<'performance' | 'balance'>('performance');
  const [loadingSamples, setLoadingSamples] = useState(false);

  const activeDoc: DocumentSummary | undefined =
    overview.documents.find((d) => d.id === selectedDocId) ?? overview.documents[0];

  const activeMetric: FinancialMetric | undefined =
    activeDoc?.metrics.find((m) => m.metric_key === selectedMetricKey) ?? activeDoc?.metrics[0];

  const revenueMetric = activeDoc?.metrics.find((m) => m.metric_key === 'revenue');

  const meanConfidence =
    activeDoc && activeDoc.metrics.length > 0
      ? Math.round(
          (activeDoc.metrics.reduce((acc, m) => acc + (m.confidence || 0), 0) /
            activeDoc.metrics.length) *
            1000
        ) / 10
      : 0;

  const chartData = overview.metrics_comparison.map((row) => ({
    name: row.ticker !== 'N/A' ? row.ticker : row.company_name.slice(0, 12),
    'Total Revenue': row.revenue ?? 0,
    'Operating Cash Flow': row.cash_flow ?? 0,
    'Net Income': row.net_income ?? 0,
    'Total Assets': row.total_assets ?? 0,
    'Total Liabilities': row.total_liabilities ?? 0,
  }));

  const handleEnsureSamples = async () => {
    setLoadingSamples(true);
    try {
      await loadSampleDocuments();
      onSamplesLoaded();
    } finally {
      setLoadingSamples(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Hero Executive Overview Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          {/* Left Editorial Intro */}
          <div className="lg:col-span-7 min-w-0 flex flex-col gap-3 sm:gap-4">
            <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-secondary font-semibold">
              Phase 1 · Deterministic Financial Intelligence
            </span>
            <h1 className="font-display text-3xl sm:text-[44px] leading-[1.15] font-semibold text-navy-deep tracking-tight">
              Financial Clarity.
              <span className="block text-secondary">Verified Evidence.</span>
            </h1>
            <p className="text-sm sm:text-[15px] text-on-surface-variant leading-relaxed max-w-xl">
              Deterministic page-by-page extraction across 10-K and annual filings. Every metric is
              normalized to USD Millions with raw source citations and zero LLM fabrication.
            </p>

            {/* Filing Switcher Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1 sm:pt-2">
              {overview.documents.map((doc) => {
                const isSelected = activeDoc?.id === doc.id;
                return (
                  <button
                    key={doc.id}
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`px-3 sm:px-3.5 py-2 rounded-md text-xs font-semibold border transition-colors ${
                      isSelected
                        ? 'bg-navy-deep text-white border-navy-deep'
                        : 'bg-surface-lowest text-on-surface-variant border-outline-variant hover:border-navy-deep hover:text-navy-deep'
                    }`}
                  >
                    {doc.ticker || doc.company_name?.slice(0, 12) || doc.filename}
                  </button>
                );
              })}

              <button
                onClick={handleEnsureSamples}
                disabled={loadingSamples}
                className="px-3 sm:px-3.5 py-2 rounded-md text-xs font-semibold border border-outline-variant bg-surface-lowest text-navy-deep hover:bg-surface-low transition-colors inline-flex items-center gap-1.5"
              >
                {loadingSamples ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-champagne-gold" />
                )}
                Ensure Samples Loaded
              </button>
            </div>
          </div>

          {/* Right Deep Navy Spotlight Card */}
          <div className="lg:col-span-5 min-w-0">
            <div className="rounded-2xl bg-navy-deep text-white p-5 sm:p-6 shadow-xl border border-navy-muted relative overflow-hidden">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-champagne-gold">
                  {activeDoc?.ticker || 'FILING'} · {activeDoc?.fiscal_year || 'FY2024'}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] font-mono text-champagne-gold">
                  <CheckCircle2 className="w-3 h-3" />
                  {revenueMetric ? `${Math.round(revenueMetric.confidence * 100)}%` : 'Ready'}
                </span>
              </div>

              <p className="text-xs text-slate-300 font-medium">Total Revenue Extracted</p>
              <div className="flex items-baseline justify-between gap-4 mt-1">
                <p className="font-mono text-3xl sm:text-4xl font-semibold text-white">
                  {formatMillions(revenueMetric?.value)}
                </p>
                <span className="text-xs font-mono text-slate-300">
                  {revenueMetric?.page_number ? `Source: p. ${revenueMetric.page_number}` : 'Pending'}
                </span>
              </div>

              {/* Minimal Gold Trajectory Visual */}
              <div className="mt-6 pt-4 border-t border-white/10">
                <svg viewBox="0 0 320 64" className="w-full h-14" aria-hidden="true">
                  <defs>
                    <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C59B5F" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#C59B5F" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M8 52 L85 44 L165 36 L240 24 L312 12 L312 62 L8 62 Z"
                    fill="url(#goldFill)"
                  />
                  <path
                    d="M8 52 L85 44 L165 36 L240 24 L312 12"
                    fill="none"
                    stroke="#C59B5F"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {[
                    [8, 52],
                    [85, 44],
                    [165, 36],
                    [240, 24],
                    [312, 12],
                  ].map(([cx, cy], idx) => (
                    <circle key={idx} cx={cx} cy={cy} r="3.5" fill="#C59B5F" />
                  ))}
                </svg>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mt-1">
                  <span>{activeDoc?.page_count ?? 0} Pages</span>
                  <span>{activeDoc?.sections.length ?? 0} Sections</span>
                  <span className="text-champagne-gold">{activeDoc?.word_count.toLocaleString() ?? 0} Words</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Public Data & Verification Standards Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-xl bg-surface-lowest border border-outline-variant px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] font-mono uppercase tracking-widest text-on-surface-variant font-semibold">
            Public Data &amp; Verification Standards
          </span>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-navy-deep">
            <span>SEC EDGAR</span>
            <span>FRED Macro</span>
            <span>FinQA</span>
            <span>CFPB</span>
            <span className="text-secondary font-mono">Deterministic pypdf</span>
          </div>
        </div>
      </section>

      {/* Normalized Statement Figures (3x2 Interactive Cards) */}
      {activeDoc && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-secondary font-semibold">
                Extracted Financial Metrics
              </span>
              <h2 className="font-display text-2xl sm:text-[28px] font-semibold text-navy-deep mt-0.5">
                Normalized Statement Figures
              </h2>
            </div>
            <p className="text-xs text-on-surface-variant">
              Click any metric card to inspect its raw PDF evidence snippet and page citation below.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeDoc.metrics.map((m) => {
              const Icon = METRIC_ICONS[m.metric_key] ?? FileText;
              const isSelected = activeMetric?.metric_key === m.metric_key;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMetricKey(m.metric_key)}
                  className={`text-left rounded-xl bg-surface-lowest p-5 transition-all border ${
                    isSelected
                      ? 'border-navy-deep ring-1 ring-navy-deep shadow-md'
                      : 'border-outline-variant hover:border-navy-muted'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-navy-deep">{m.metric_label}</p>
                      <p className="text-[11px] font-mono text-on-surface-variant mt-0.5">
                        {m.page_number ? `Page ${m.page_number} · ${Math.round(m.confidence * 100)}%` : 'Not matched'}
                      </p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-surface-low border border-outline-variant flex items-center justify-center text-secondary">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <p className="font-mono text-2xl font-semibold text-navy-deep mt-4">
                    {formatMillions(m.value)}
                  </p>

                  <div className="mt-4 pt-3 border-t border-surface-container flex items-center justify-between text-xs font-medium text-on-surface-variant">
                    <span>{isSelected ? 'Inspecting evidence' : 'Inspect evidence'}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-navy-deep" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Deep Navy KPI Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-2xl bg-navy-deep text-white px-6 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          <div>
            <FileText className="w-5 h-5 text-champagne-gold mx-auto mb-2" />
            <p className="font-mono text-2xl font-semibold">{overview.total_documents}</p>
            <p className="text-xs text-slate-300 mt-0.5">Ingested Annual Reports</p>
          </div>
          <div>
            <Layers className="w-5 h-5 text-champagne-gold mx-auto mb-2" />
            <p className="font-mono text-2xl font-semibold">{overview.total_pages}</p>
            <p className="text-xs text-slate-300 mt-0.5">Normalized PDF Pages</p>
          </div>
          <div>
            <ShieldCheck className="w-5 h-5 text-champagne-gold mx-auto mb-2" />
            <p className="font-mono text-2xl font-semibold">{meanConfidence}%</p>
            <p className="text-xs text-slate-300 mt-0.5">Mean Extraction Confidence</p>
          </div>
          <div>
            <Cpu className="w-5 h-5 text-champagne-gold mx-auto mb-2" />
            <p className="font-mono text-2xl font-semibold">0</p>
            <p className="text-xs text-slate-300 mt-0.5">Fabricated Figures (CPU-Only)</p>
          </div>
        </div>
      </section>

      {/* Cross-Filing Benchmark + Evidence Trail */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recharts Cross-Filing Benchmark */}
        <div className="lg:col-span-7 min-w-0 rounded-2xl bg-surface-lowest border border-outline-variant p-4 sm:p-6">
          <span className="text-[11px] font-mono uppercase tracking-widest text-secondary font-semibold">
            Cross-Filing Benchmark
          </span>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-navy-deep mt-0.5">
            Financial Statement Comparison
          </h3>

          <div className="inline-flex flex-wrap rounded-lg bg-surface-low p-1 border border-outline-variant mt-4 mb-5 gap-1">
            <button
              onClick={() => setChartMode('performance')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                chartMode === 'performance' ? 'bg-navy-deep text-white' : 'text-on-surface-variant'
              }`}
            >
              Revenue &amp; Cash Flow
            </button>
            <button
              onClick={() => setChartMode('balance')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                chartMode === 'balance' ? 'bg-navy-deep text-white' : 'text-on-surface-variant'
              }`}
            >
              Assets vs. Liabilities
            </button>
          </div>

          <div className="h-56 sm:h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E0E2EA" />
                <XAxis dataKey="name" stroke="#44474D" fontSize={12} />
                <YAxis stroke="#44474D" fontSize={12} width={45} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A1F38',
                    borderColor: '#1E314B',
                    color: '#FFFFFF',
                    borderRadius: '8px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                {chartMode === 'performance' ? (
                  <>
                    <Bar dataKey="Total Revenue" fill="#0A1F38" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Operating Cash Flow" fill="#C59B5F" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Net Income" fill="#354863" radius={[4, 4, 0, 0]} />
                  </>
                ) : (
                  <>
                    <Bar dataKey="Total Assets" fill="#0A1F38" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Total Liabilities" fill="#C59B5F" radius={[4, 4, 0, 0]} />
                  </>
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Evidence Trail */}
        <div className="lg:col-span-5 min-w-0 rounded-2xl bg-surface-lowest border border-outline-variant p-4 sm:p-6 flex flex-col justify-between">
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-widest text-secondary font-semibold">
                Evidence Trail
              </span>
              {activeMetric && activeMetric.confidence > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-success-container text-success text-[11px] font-semibold">
                  {Math.round(activeMetric.confidence * 100)}% Match
                </span>
              )}
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-navy-deep mt-0.5">
              {activeMetric?.metric_label ?? 'Select a Metric'}
            </h3>

            <div className="mt-4 rounded-xl bg-surface-low border border-outline-variant p-4 grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] text-on-surface-variant">Normalized Value</p>
                <p className="font-mono text-base font-semibold text-navy-deep mt-0.5">
                  {formatMillions(activeMetric?.value)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-on-surface-variant">Document &amp; Page</p>
                <p className="font-mono text-base font-semibold text-secondary mt-0.5">
                  {activeDoc?.ticker || 'DOC'} · {activeMetric?.page_number ? `p. ${activeMetric.page_number}` : 'N/A'}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-[11px] text-on-surface-variant">Extraction Method</p>
              <p className="text-sm font-semibold text-navy-deep mt-0.5">
                {activeMetric?.extraction_method ?? 'Deterministic Regex Pattern'}
              </p>
            </div>

            <div className="mt-4 rounded-xl bg-surface-low border border-outline-variant p-4">
              <p className="text-[10px] font-mono uppercase tracking-widest text-on-surface-variant font-semibold mb-1.5">
                Raw PDF Evidence Snippet
              </p>
              <p className="font-mono text-xs text-on-surface leading-relaxed break-words">
                {activeMetric?.raw_text ? `"${activeMetric.raw_text}"` : 'No matching evidence snippet found.'}
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-surface-container flex items-center justify-between text-xs">
            <span className="text-on-surface-variant">Deterministic pypdf parser</span>
            {activeDoc && (
              <button
                onClick={() => onInspectDocument(activeDoc.id, activeMetric?.page_number ?? 1)}
                className="font-semibold text-navy-deep hover:text-secondary inline-flex items-center gap-1"
              >
                Jump to Page <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Ingested Financial Filings Table */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-3">
        <div className="flex items-end justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-secondary font-semibold">
              Document History
            </span>
            <h2 className="font-display text-2xl font-semibold text-navy-deep mt-0.5">
              Ingested Financial Filings
            </h2>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs font-mono text-on-surface-variant hover:text-navy-deep"
          >
            {overview.total_documents} filings indexed →
          </button>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-3">
          {overview.documents.map((doc) => {
            const netIncome = doc.metrics.find((m) => m.metric_key === 'net_income')?.value;
            const isActive = activeDoc?.id === doc.id;
            return (
              <div
                key={doc.id}
                className="rounded-xl bg-surface-lowest border border-outline-variant p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-navy-deep truncate">
                      {doc.company_name || doc.filename}
                    </p>
                    <p className="font-mono text-[11px] text-on-surface-variant truncate mt-0.5">
                      {doc.filename}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded text-[11px] font-mono font-semibold ${
                      isActive ? 'bg-[#FFEEDC] text-secondary' : 'bg-surface-low text-on-surface-variant'
                    }`}
                  >
                    {doc.ticker || 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-surface-container">
                  <span className="font-mono text-on-surface-variant">
                    {doc.page_count}p · {doc.sections.length} sec ·{' '}
                    <strong className="text-navy-deep">{formatMillions(netIncome)}</strong>
                  </span>
                  <button
                    onClick={() => onInspectDocument(doc.id)}
                    className="font-semibold text-navy-deep hover:text-secondary inline-flex items-center gap-1"
                  >
                    Inspect <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block rounded-2xl bg-surface-lowest border border-outline-variant overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-low border-b border-outline-variant text-xs text-on-surface-variant">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Filing Name</th>
                  <th className="px-4 py-3.5 font-semibold">Ticker</th>
                  <th className="px-4 py-3.5 font-semibold">Pages</th>
                  <th className="px-4 py-3.5 font-semibold">Sections</th>
                  <th className="px-4 py-3.5 font-semibold text-right">Net Income</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {overview.documents.map((doc) => {
                  const netIncome = doc.metrics.find((m) => m.metric_key === 'net_income')?.value;
                  const isActive = activeDoc?.id === doc.id;
                  return (
                    <tr key={doc.id} className="hover:bg-surface-low/60 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-xs text-navy-deep font-medium">
                        {doc.filename}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold ${
                            isActive
                              ? 'bg-[#FFEEDC] text-secondary'
                              : 'bg-surface-low text-on-surface-variant'
                          }`}
                        >
                          {doc.ticker || 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-on-surface-variant">{doc.page_count}</td>
                      <td className="px-4 py-3.5 font-mono text-xs text-on-surface-variant">
                        {doc.sections.length}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-navy-deep">
                        {formatMillions(netIncome)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => onInspectDocument(doc.id)}
                          className="text-xs font-semibold text-navy-deep hover:text-secondary inline-flex items-center gap-1"
                        >
                          {isActive ? 'Active' : 'Inspect'} <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
