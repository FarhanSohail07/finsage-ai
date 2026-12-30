import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  FileText,
  Layers,
  Loader2,
  Quote,
  Scale,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { loadSampleDocuments } from '../services/api';
import type { DashboardOverview, DocumentSummary, FinancialMetric, NavTab } from '../types/financial';

interface OverviewPageProps {
  overview: DashboardOverview;
  searchQuery: string;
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
  searchQuery,
  onInspectDocument,
  onNavigate,
  onSamplesLoaded,
}: OverviewPageProps) {
  const [selectedDocId, setSelectedDocId] = useState<number>(overview.documents[0]?.id ?? 0);
  const [selectedMetricKey, setSelectedMetricKey] = useState<string>('revenue');
  const [loadingSamples, setLoadingSamples] = useState(false);

  const activeDoc: DocumentSummary | undefined =
    overview.documents.find((d) => d.id === selectedDocId) ?? overview.documents[0];

  const metricsList = activeDoc?.metrics ?? [];
  const q = searchQuery.trim().toLowerCase();
  const filteredMetrics = metricsList.filter(
    (m) =>
      !q ||
      m.metric_label.toLowerCase().includes(q) ||
      (m.raw_text ?? '').toLowerCase().includes(q) ||
      String(m.page_number ?? '').includes(q)
  );

  const activeMetric: FinancialMetric | undefined =
    metricsList.find((m) => m.metric_key === selectedMetricKey) ?? metricsList[0];

  const revenueMetric = metricsList.find((m) => m.metric_key === 'revenue');
  const netIncomeMetric = metricsList.find((m) => m.metric_key === 'net_income');
  const cashFlowMetric = metricsList.find((m) => m.metric_key === 'cash_flow');

  const netMarginPct =
    revenueMetric?.value && netIncomeMetric?.value
      ? `${((netIncomeMetric.value / revenueMetric.value) * 100).toFixed(1)}%`
      : '—';

  const waveData = overview.metrics_comparison.map((row) => ({
    name: row.ticker !== 'N/A' ? row.ticker : row.company_name.slice(0, 8),
    Revenue: row.revenue ?? 0,
    'Net Income': row.net_income ?? 0,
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

  if (!activeDoc) {
    return (
      <div className="rounded-2xl bg-surface-lowest border border-outline-variant p-8 text-center space-y-4">
        <p className="font-headline text-xl font-semibold text-on-surface">
          No financial documents loaded yet
        </p>
        <p className="text-sm text-on-surface-variant">
          Upload a 10-K or annual report PDF, or load the bundled Phase 1 sample reports.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={handleEnsureSamples}
            disabled={loadingSamples}
            className="px-5 py-2.5 rounded-full bg-surface-low border border-outline-variant text-sm font-semibold text-on-surface inline-flex items-center gap-2"
          >
            {loadingSamples ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Load Sample Reports
          </button>
          <button
            type="button"
            onClick={() => onNavigate('upload')}
            className="px-5 py-2.5 rounded-full bg-primary text-on-primary text-sm font-semibold inline-flex items-center gap-2"
          >
            Upload PDF <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Center-Left Column (8 cols): Featured Filing + 2-Up Ratios + Metrics Ledger + Evidence Quote */}
      <div className="xl:col-span-8 min-w-0 flex flex-col gap-6 lg:gap-8">
        {/* Top Row: Featured Terracotta Card + 2-Up Ratio Mini Cards */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-stretch">
          <article className="md:col-span-7 bg-primary text-on-primary rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-on-primary/80 uppercase tracking-wider">
                  {activeDoc.fiscal_year || 'FY2024'} · {activeDoc.document_type}
                </span>
                <h1 className="font-headline text-2xl sm:text-[28px] leading-tight font-semibold text-on-primary mt-1 break-words">
                  {activeDoc.company_name || activeDoc.filename}
                </h1>
              </div>
              <span className="shrink-0 px-3 py-1 rounded-full bg-primary-container text-on-primary font-mono text-xs font-medium tabular-nums">
                {revenueMetric?.confidence ? `${Math.round(revenueMetric.confidence * 100)}% Match` : 'Parsed'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 pt-4 border-t border-primary-container">
              <div>
                <span className="text-[11px] font-semibold text-on-primary/80">Total Revenue</span>
                <p className="font-mono text-2xl font-semibold text-on-primary tabular-nums mt-0.5">
                  {formatMillions(revenueMetric?.value)}
                </p>
              </div>
              <div className="text-right">
                <span className="text-[11px] font-semibold text-on-primary/80">Net Margin</span>
                <p className="font-mono text-base font-semibold text-on-primary tabular-nums mt-0.5">
                  {netMarginPct}
                </p>
              </div>
            </div>
          </article>

          {/* 2-Up Key Ratios */}
          <div className="md:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setSelectedMetricKey('net_income')}
              className={`text-left bg-surface-lowest border rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors ${
                selectedMetricKey === 'net_income'
                  ? 'border-primary ring-1 ring-primary'
                  : 'border-outline-variant hover:border-primary'
              }`}
            >
              <span className="w-10 h-10 rounded-full bg-sand-soft text-on-primary flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </span>
              <div>
                <span className="text-xs text-on-surface-variant">Net Income</span>
                <p className="font-mono text-sm sm:text-base font-semibold text-on-surface tabular-nums mt-1">
                  {formatMillions(netIncomeMetric?.value)}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedMetricKey('cash_flow')}
              className={`text-left bg-surface-lowest border rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors ${
                selectedMetricKey === 'cash_flow'
                  ? 'border-primary ring-1 ring-primary'
                  : 'border-outline-variant hover:border-primary'
              }`}
            >
              <span className="w-10 h-10 rounded-full bg-secondary-container text-secondary flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </span>
              <div>
                <span className="text-xs text-on-surface-variant">Operating Cash</span>
                <p className="font-mono text-sm sm:text-base font-semibold text-on-surface tabular-nums mt-1">
                  {formatMillions(cashFlowMetric?.value)}
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Extracted Statement Metrics Ledger */}
        <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-5 sm:p-7 flex flex-col gap-4">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-xl sm:text-[22px] font-semibold text-on-surface">
                Extracted Statement Metrics
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Click any row to inspect its deterministic PDF evidence snippet
              </p>
            </div>
            <span className="font-mono text-xs text-on-surface-variant tabular-nums">
              {filteredMetrics.length} metrics
            </span>
          </header>

          <div className="divide-y divide-outline-variant/60">
            {filteredMetrics.map((m) => {
              const Icon = METRIC_ICONS[m.metric_key] ?? FileText;
              const isSelected = activeMetric?.metric_key === m.metric_key;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMetricKey(m.metric_key)}
                  className={`w-full py-3 px-1.5 sm:px-2.5 flex items-center justify-between gap-2 sm:gap-3 text-left rounded-xl transition-colors ${
                    isSelected ? 'bg-surface-low' : 'hover:bg-surface-low'
                  }`}
                >
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] sm:text-sm font-semibold text-on-surface truncate">
                        {m.metric_label}
                      </p>
                      <p className="text-[11px] sm:text-xs text-on-surface-variant truncate">
                        {m.page_number ? `Page ${m.page_number}` : 'Not matched'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <span className="font-mono text-xs sm:text-sm font-semibold text-on-surface tabular-nums">
                      {formatMillions(m.value)}
                    </span>
                    <span className="font-mono text-[11px] sm:text-xs font-medium text-secondary tabular-nums">
                      {Math.round(m.confidence * 100)}%
                    </span>
                  </div>
                </button>
              );
            })}
            {filteredMetrics.length === 0 && (
              <p className="py-6 text-center text-xs text-on-surface-variant">
                No metrics match &ldquo;{searchQuery}&rdquo;.
              </p>
            )}
          </div>
        </section>

        {/* Deterministic Evidence Callout */}
        <article className="bg-surface-low border border-outline-variant rounded-2xl p-5 sm:p-7 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Quote className="w-5 h-5 text-espresso-dark shrink-0" />
              <h3 className="text-sm sm:text-[15px] font-semibold text-on-surface truncate">
                {activeMetric?.metric_label ?? 'Evidence'} —{' '}
                {activeMetric?.page_number ? `Page ${activeMetric.page_number} Evidence` : 'No page match'}
              </h3>
            </div>
            {activeMetric && activeMetric.confidence > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-xs font-semibold tabular-nums">
                {Math.round(activeMetric.confidence * 100)}% Match
              </span>
            )}
          </div>
          <blockquote className="font-mono text-xs text-on-surface-variant leading-relaxed break-words">
            {activeMetric?.raw_text
              ? `"${activeMetric.raw_text}"`
              : 'No matching text snippet found for this metric in the uploaded PDF.'}
          </blockquote>
          <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-on-surface-variant">{activeDoc.summary_method}</span>
            <button
              type="button"
              onClick={() => onInspectDocument(activeDoc.id, activeMetric?.page_number ?? 1)}
              className="font-semibold text-secondary hover:text-on-surface inline-flex items-center gap-1"
            >
              Inspect Full Page <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </article>
      </div>

      {/* Right Rail (4 cols): Smooth Revenue Wave Chart + Stacked Indexed Filings */}
      <aside className="xl:col-span-4 min-w-0 flex flex-col gap-6 lg:gap-8">
        <article className="bg-surface-lowest border border-outline-variant rounded-2xl p-5 sm:p-7 flex flex-col gap-4">
          <header className="flex items-start justify-between gap-2">
            <div>
              <span className="text-xs text-on-surface-variant">Portfolio Revenue Pace</span>
              <p className="font-mono text-2xl font-semibold text-on-surface tabular-nums mt-0.5">
                {formatMillions(revenueMetric?.value)}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-surface-low border border-outline-variant text-xs font-semibold text-on-surface-variant">
              {activeDoc.fiscal_year || 'FY2024'}
            </span>
          </header>

          <div className="h-44 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={waveData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="terracottaFade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#B28867" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#B28867" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE8E6" />
                <XAxis dataKey="name" stroke="#52443E" fontSize={11} />
                <YAxis stroke="#52443E" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FCF9F7',
                    borderColor: '#D7C2BA',
                    color: '#1B1C1B',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="Revenue"
                  stroke="#B28867"
                  strokeWidth={2.5}
                  fill="url(#terracottaFade)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Stacked Indexed Filings */}
        <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-5 sm:p-7 flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-on-surface">Indexed Filings</h2>
            <button
              type="button"
              onClick={handleEnsureSamples}
              disabled={loadingSamples}
              className="text-xs font-semibold text-secondary hover:text-on-surface inline-flex items-center gap-1"
            >
              {loadingSamples ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-espresso-dark" />
              )}
              Seed Samples
            </button>
          </header>

          <div className="flex flex-col gap-2.5">
            {overview.documents.map((doc) => {
              const isSelected = doc.id === activeDoc.id;
              const docNetIncome = doc.metrics.find((m) => m.metric_key === 'net_income')?.value;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`w-full text-left border rounded-2xl p-4 flex items-center justify-between gap-3 transition-colors ${
                    isSelected
                      ? 'bg-secondary-container text-on-secondary-container border-secondary'
                      : 'bg-surface-low text-on-surface border-outline-variant hover:border-primary'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">
                      {doc.company_name || doc.filename}
                    </p>
                    <p className="font-mono text-xs opacity-80 mt-0.5">
                      {doc.page_count} pages · {doc.ticker || 'DOC'}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-semibold tabular-nums">
                      {formatMillions(docNetIncome)}
                    </p>
                    <p className="text-[11px] font-semibold">{isSelected ? 'Active' : 'Select'}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="text-xs font-semibold text-secondary hover:text-on-surface text-right pt-1"
          >
            Manage all {overview.total_documents} filings →
          </button>
        </section>
      </aside>
    </div>
  );
}
