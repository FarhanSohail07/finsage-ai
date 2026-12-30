import { useState } from 'react';
import { Download, Eye, Search, Trash2 } from 'lucide-react';
import { deleteDocument, getDownloadUrl } from '../services/api';
import type { DocumentSummary } from '../types/financial';

interface HistoryPageProps {
  documents: DocumentSummary[];
  searchQuery?: string;
  onInspectDocument: (docId: number) => void;
  onRefresh: () => void;
}

export function HistoryPage({
  documents,
  searchQuery = '',
  onInspectDocument,
  onRefresh,
}: HistoryPageProps) {
  const [localQuery, setLocalQuery] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const combinedQuery = (localQuery || searchQuery).trim().toLowerCase();
  const filtered = documents.filter((d) => {
    if (!combinedQuery) return true;
    return (
      d.filename.toLowerCase().includes(combinedQuery) ||
      (d.company_name ?? '').toLowerCase().includes(combinedQuery) ||
      (d.ticker ?? '').toLowerCase().includes(combinedQuery)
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-secondary font-semibold">
            Indexed Filings
          </span>
          <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-on-surface mt-0.5">
            Document History
          </h2>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Filter by company, ticker, filename..."
            className="pl-10 pr-4 py-2 rounded-full bg-surface-lowest border border-outline-variant text-sm text-on-surface placeholder-on-surface-variant/60 focus:outline-none focus:border-primary w-full"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-error-container border border-error/30 px-4 py-3 text-sm text-on-error-container">
          {error}
        </div>
      )}

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((doc) => (
          <div
            key={doc.id}
            className="rounded-2xl bg-surface-lowest border border-outline-variant p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-semibold text-sm text-on-surface break-words">
                  {doc.company_name || doc.filename}
                </div>
                <div className="text-[11px] font-mono text-on-surface-variant truncate mt-0.5">
                  {doc.filename}
                </div>
              </div>
              {doc.ticker && (
                <span className="shrink-0 text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-sand-soft text-on-sand-soft font-semibold">
                  {doc.ticker}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant pt-2 border-t border-outline-variant/50">
              <span className="font-mono">
                {doc.page_count}p · {doc.word_count.toLocaleString()}w ·{' '}
                {(doc.file_size_bytes / 1024).toFixed(1)} KB
              </span>
              <div className="inline-flex items-center gap-2">
                <button
                  onClick={() => onInspectDocument(doc.id)}
                  title="Analyze Document"
                  className="p-2 rounded-full bg-surface-low text-on-surface border border-outline-variant"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <a
                  href={getDownloadUrl(doc.id)}
                  title="Download PDF"
                  className="p-2 rounded-full bg-surface-low text-on-surface border border-outline-variant"
                >
                  <Download className="w-4 h-4" />
                </a>
                <button
                  onClick={() => handleDelete(doc.id)}
                  disabled={deletingId === doc.id}
                  title="Delete Document"
                  className="p-2 rounded-full bg-surface-low text-error border border-outline-variant disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="rounded-2xl bg-surface-lowest border border-outline-variant p-6 text-center text-sm text-on-surface-variant">
            No matching documents found.
          </div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl bg-surface-lowest border border-outline-variant overflow-hidden">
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
            <tbody className="divide-y divide-outline-variant/50">
              {filtered.map((doc) => (
                <tr key={doc.id} className="hover:bg-surface-low transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-on-surface">
                      {doc.company_name || doc.filename}{' '}
                      {doc.ticker && (
                        <span className="ml-1.5 text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-sand-soft text-on-sand-soft">
                          {doc.ticker}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-mono text-on-surface-variant mt-0.5">{doc.filename}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        doc.is_sample
                          ? 'bg-secondary-container text-on-secondary-container'
                          : 'bg-success-container text-on-success-container'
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
                        className="p-2 rounded-full bg-surface-low hover:bg-primary hover:text-on-primary text-on-surface border border-outline-variant transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <a
                        href={getDownloadUrl(doc.id)}
                        title="Download PDF"
                        className="p-2 rounded-full bg-surface-low hover:bg-surface-container text-on-surface border border-outline-variant transition-colors"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => handleDelete(doc.id)}
                        disabled={deletingId === doc.id}
                        title="Delete Document"
                        className="p-2 rounded-full bg-surface-low hover:bg-error-container text-error border border-outline-variant transition-colors disabled:opacity-50"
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
