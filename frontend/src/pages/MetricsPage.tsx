import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DocumentSummary } from '../types/financial';

interface MetricsPageProps {
  documents: DocumentSummary[];
}

export function MetricsPage({ documents }: MetricsPageProps) {
  const [selectedDocId, setSelectedDocId] = useState<number>(documents[0]?.id ?? 0);

  if (documents.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <div className="rounded-2xl bg-surface-lowest border border-outline-variant p-8 text-center">
          <p className="text-navy-deep font-medium">
            No documents available. Upload a PDF to extract metrics.
          </p>
        </div>
      </div>
    );
  }

  const activeDoc = documents.find((d) => d.id === selectedDocId) ?? documents[0];
  const chartData = activeDoc.metrics
    .filter((m) => m.value !== null)
    .map((m) => ({
      metric: m.metric_label,
      value: m.value ?? 0,
    }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-secondary font-semibold">
            Standardized Financial Data
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-navy-deep mt-0.5">
            Extracted Financial Metrics
          </h2>
        </div>

        <select
          value={activeDoc.id}
          onChange={(e) => setSelectedDocId(Number(e.target.value))}
          className="w-full md:w-auto max-w-full rounded-lg bg-surface-lowest border border-outline-variant px-3.5 py-2 text-sm font-medium text-navy-deep focus:outline-none focus:border-navy-deep"
        >
          {documents.map((doc) => (
            <option key={doc.id} value={doc.id}>
              {doc.company_name || doc.filename} {doc.ticker ? `(${doc.ticker})` : ''}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {activeDoc.metrics.map((m) => (
          <div
            key={m.id}
            className="rounded-xl bg-surface-lowest border border-outline-variant p-5 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-navy-deep">{m.metric_label}</span>
              {m.page_number ? (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-surface-low text-secondary border border-outline-variant">
                  Page {m.page_number}
                </span>
              ) : (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-surface-low text-on-surface-variant">
                  Not found
                </span>
              )}
            </div>
            <p className="font-mono text-2xl font-semibold text-navy-deep">
              {m.value !== null ? `$${m.value.toLocaleString('en-US', { maximumFractionDigits: 2 })}M` : '—'}
            </p>
            <p className="text-xs font-mono text-on-surface-variant truncate" title={m.raw_text ?? ''}>
              {m.raw_text ? `"${m.raw_text}"` : 'No matching pattern in document'}
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-surface-container text-[11px] text-on-surface-variant">
              <span>{m.extraction_method}</span>
              <span className="font-mono font-semibold text-success">
                {Math.round(m.confidence * 100)}%
              </span>
            </div>
          </div>
        ))}
      </div>

      {chartData.length > 0 && (
        <div className="rounded-2xl bg-surface-lowest border border-outline-variant p-4 sm:p-6 min-w-0">
          <h3 className="font-display text-lg sm:text-xl font-semibold text-navy-deep mb-1">
            {activeDoc.company_name || activeDoc.filename} — Metric Breakdown (USD Millions)
          </h3>
          <p className="text-xs text-on-surface-variant mb-4">All values normalized to USD Millions</p>
          <div className="h-60 sm:h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E0E2EA" />
                <XAxis dataKey="metric" stroke="#44474D" fontSize={11} />
                <YAxis stroke="#44474D" fontSize={11} width={45} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A1F38',
                    borderColor: '#1E314B',
                    color: '#FFFFFF',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="value" fill="#0A1F38" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Mobile Audit Trail Cards */}
      <div className="md:hidden space-y-3">
        <h3 className="text-sm font-semibold text-navy-deep">Metric Extraction Audit Trail</h3>
        {activeDoc.metrics.map((m) => (
          <div key={m.id} className="rounded-xl bg-surface-lowest border border-outline-variant p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-navy-deep">{m.metric_label}</span>
              <span className="font-mono text-sm font-semibold text-navy-deep">
                {m.value !== null ? `$${m.value.toLocaleString('en-US', { maximumFractionDigits: 2 })}M` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
              <span>Page: {m.page_number ?? '—'}</span>
              <span className="text-success font-semibold">{Math.round(m.confidence * 100)}%</span>
            </div>
            {m.raw_text && (
              <p className="text-xs font-mono text-on-surface-variant break-words pt-1 border-t border-surface-container">
                {m.raw_text}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="hidden md:block rounded-2xl bg-surface-lowest border border-outline-variant overflow-hidden">
        <div className="px-5 py-4 border-b border-outline-variant">
          <h3 className="text-sm font-semibold text-navy-deep">Metric Extraction Audit Trail</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-low text-xs text-on-surface-variant border-b border-outline-variant">
              <tr>
                <th className="px-5 py-3 font-semibold">Metric</th>
                <th className="px-4 py-3 text-right font-semibold">Value (USD M)</th>
                <th className="px-4 py-3 font-semibold">Page</th>
                <th className="px-4 py-3 font-semibold">Confidence</th>
                <th className="px-5 py-3 font-semibold">Matched Evidence Snippet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {activeDoc.metrics.map((m) => (
                <tr key={m.id} className="hover:bg-surface-low/60">
                  <td className="px-5 py-3 font-medium text-navy-deep">{m.metric_label}</td>
                  <td className="px-4 py-3 text-right font-mono text-navy-deep font-semibold">
                    {m.value !== null ? `$${m.value.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : '—'}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-on-surface-variant">
                    {m.page_number ?? '—'}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-success font-semibold">
                    {Math.round(m.confidence * 100)}%
                  </td>
                  <td className="px-5 py-3 text-xs font-mono text-on-surface-variant">{m.raw_text || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
