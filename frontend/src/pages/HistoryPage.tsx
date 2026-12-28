import { useState } from 'react';
import { Download, Eye, Search, Trash2 } from 'lucide-react';
import { deleteDocument, getDownloadUrl } from '../services/api';
import type { DocumentSummary } from '../types/financial';

interface HistoryPageProps {
  documents: DocumentSummary[];
  onInspectDocument: (docId: number) => void;
  onRefresh: () => void;
}

export function HistoryPage({ documents, onInspectDocument, onRefresh }: HistoryPageProps) {
  const [query, setQuery] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = documents.filter((d) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      d.filename.toLowerCase().includes(q) ||
      (d.company_name ?? '').toLowerCase().includes(q) ||
      (d.ticker ?? '').toLowerCase().includes(q)
    );
  });

  const handleDelete = async (docId: number) => {
    setDeletingId(docId);
    setError(null);
    try {
      await deleteDocument(docId);
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete document.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-secondary font-semibold">
            Document History
          </span>
          <h2 className="font-display text-3xl font-semibold text-navy-deep mt-0.5">
            Ingested Financial Filings
          </h2>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by company, ticker, filename..."
            className="pl-9 pr-4 py-2 rounded-lg bg-surface-lowest border border-outline-variant text-sm text-on-surface placeholder-on-surface-variant/60 focus:outline-none focus:border-navy-deep w-72"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-[#FFDAD6] border border-error/30 px-4 py-3 text-sm text-error">
          {error}
        </div>
      )}

      <div className="rounded-2xl bg-surface-lowest border border-outline-variant overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-low text-xs text-on-surface-variant border-b border-outline-variant">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Document / Company</th>
                <th className="px-4 py-3.5 font-semibold">Type</th>
                <th className="px-4 py-3.5 font-semibold">Pages</th>
                <th className="px-4 py-3.5 font-semibold">Words</th>
                <th className="px-4 py-3.5 font-semibold">Size</th>
                <th className="px-4 py-3.5 font-semibold">Ingested</th>
                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {filtered.map((doc) => (
                <tr key={doc.id} className="hover:bg-surface-low/60 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-navy-deep">
                      {doc.company_name || doc.filename}{' '}
                      {doc.ticker && (
                        <span className="ml-1.5 text-[11px] font-mono px-2 py-0.5 rounded bg-[#FFEEDC] text-secondary">
                          {doc.ticker}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-mono text-on-surface-variant mt-0.5">{doc.filename}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                        doc.is_sample
                          ? 'bg-surface-low text-navy-deep border border-outline-variant'
                          : 'bg-success-container text-success'
                      }`}
                    >
                      {doc.document_type}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-on-surface-variant">{doc.page_count}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-on-surface-variant">
                    {doc.word_count.toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-on-surface-variant">
                    {(doc.file_size_bytes / 1024).toFixed(1)} KB
                  </td>
                  <td className="px-4 py-3.5 text-xs text-on-surface-variant">
                    {new Date(doc.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => onInspectDocument(doc.id)}
                        title="Analyze Document"
                        className="p-1.5 rounded-md bg-surface-low hover:bg-navy-deep hover:text-white text-navy-deep border border-outline-variant transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <a
                        href={getDownloadUrl(doc.id)}
                        title="Download PDF"
                        className="p-1.5 rounded-md bg-surface-low hover:bg-surface-container text-navy-deep border border-outline-variant transition-colors"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => handleDelete(doc.id)}
                        disabled={deletingId === doc.id}
                        title="Delete Document"
                        className="p-1.5 rounded-md bg-surface-low hover:bg-[#FFDAD6] text-error border border-outline-variant transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-on-surface-variant">
                    No matching documents found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
