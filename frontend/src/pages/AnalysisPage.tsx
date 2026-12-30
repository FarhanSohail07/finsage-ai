import { useEffect, useState } from 'react';
import { BookOpen, FileText, Loader2, Tag } from 'lucide-react';
import { fetchDocumentDetail } from '../services/api';
import type { DocumentDetail, DocumentSummary } from '../types/financial';

interface AnalysisPageProps {
  documents: DocumentSummary[];
  selectedDocId: number | null;
  initialPage?: number;
  searchQuery?: string;
  onSelectDocId: (id: number) => void;
}

export function AnalysisPage({
  documents,
  selectedDocId,
  initialPage = 1,
  searchQuery = '',
  onSelectDocId,
}: AnalysisPageProps) {
  const [detail, setDetail] = useState<DocumentDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [activePage, setActivePage] = useState<number>(initialPage);
  const [error, setError] = useState<string | null>(null);

  const effectiveId = selectedDocId ?? documents[0]?.id ?? null;

  useEffect(() => {
    setActivePage(initialPage);
  }, [initialPage]);

  useEffect(() => {
    if (!effectiveId) {
      setDetail(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchDocumentDetail(effectiveId)
      .then((data) => {
        if (!cancelled) {
          setDetail(data);
          setActivePage((prev) => (prev >= 1 && prev <= data.pages.length ? prev : 1));
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load document.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [effectiveId]);

  if (documents.length === 0) {
    return (
      <div className="rounded-2xl bg-surface-lowest border border-outline-variant p-8 text-center">
        <p className="text-on-surface font-medium">No documents available for analysis.</p>
      </div>
    );
  }

  const q = searchQuery.trim().toLowerCase();
  const visibleSections =
    detail?.sections.filter(
      (s) =>
        !q ||
        s.title.toLowerCase().includes(q) ||
        (s.excerpt ?? '').toLowerCase().includes(q) ||
        String(s.page_start).includes(q)
    ) ?? [];

  const currentPageObj = detail?.pages.find((p) => p.page_number === activePage) ?? detail?.pages[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-secondary font-semibold">
            Document Analysis
          </span>
          <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-on-surface mt-0.5">
            Section Navigator &amp; Page Evidence
          </h2>
        </div>

        <select
          value={effectiveId ?? ''}
          onChange={(e) => onSelectDocId(Number(e.target.value))}
          className="w-full md:w-auto max-w-full rounded-full bg-surface-lowest border border-outline-variant px-4 py-2 text-sm font-medium text-on-surface focus:outline-none focus:border-primary"
        >
          {documents.map((doc) => (
            <option key={doc.id} value={doc.id}>
              {doc.company_name || doc.filename} {doc.ticker ? `(${doc.ticker})` : ''} —{' '}
              {doc.fiscal_year || 'N/A'}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-on-surface text-sm py-8">
          <Loader2 className="w-4 h-4 animate-spin text-espresso-dark" /> Loading document analysis...
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-error-container border border-error/30 px-4 py-3 text-sm text-on-error-container">
          {error}
        </div>
      )}

      {detail && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 min-w-0 space-y-6">
            <div className="rounded-2xl bg-surface-lowest border border-outline-variant p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-semibold text-on-surface flex items-center gap-2">
                  <FileText className="w-4 h-4 text-espresso-dark" />
                  Document Summary
                </h3>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container">
                  {detail.summary_method}
                </span>
              </div>
              <pre className="whitespace-pre-wrap break-words font-body text-xs text-on-surface-variant leading-relaxed bg-surface-low rounded-xl p-3.5 border border-outline-variant">
                {detail.summary || 'No summary generated.'}
              </pre>
            </div>

            <div className="rounded-2xl bg-surface-lowest border border-outline-variant p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-on-surface flex items-center gap-2 mb-3">
                <Tag className="w-4 h-4 text-secondary" />
                Identified Sections ({visibleSections.length})
              </h3>
              {visibleSections.length === 0 ? (
                <p className="text-xs text-on-surface-variant">No matching sections detected.</p>
              ) : (
                <div className="space-y-2.5">
                  {visibleSections.map((sec) => (
                    <button
                      key={sec.id}
                      onClick={() => setActivePage(sec.page_start)}
                      className="w-full text-left rounded-xl bg-surface-low hover:bg-surface-container border border-outline-variant p-3 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-on-surface truncate">{sec.title}</span>
                        <span className="text-[11px] font-mono shrink-0 px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-semibold">
                          p. {sec.page_start}
                        </span>
                      </div>
                      {sec.excerpt && (
                        <p className="text-[11px] text-on-surface-variant mt-1 line-clamp-2 break-words">
                          {sec.excerpt}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 min-w-0 rounded-2xl bg-surface-lowest border border-outline-variant p-4 sm:p-5 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline-variant/60">
              <h3 className="text-sm font-semibold text-on-surface flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-secondary" />
                Extracted Page Content ({detail.word_count.toLocaleString()} words)
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                {detail.pages.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setActivePage(p.page_number)}
                    className={`px-3 py-1 rounded-full text-xs font-mono font-semibold transition-colors ${
                      activePage === p.page_number
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-low text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    Page {p.page_number}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex-1 bg-surface-low rounded-xl border border-outline-variant p-3.5 sm:p-4 overflow-y-auto max-h-[380px] sm:max-h-[600px]">
              {currentPageObj ? (
                <pre className="whitespace-pre-wrap break-words font-mono text-xs text-on-surface leading-relaxed">
                  {currentPageObj.text_content}
                </pre>
              ) : (
                <p className="text-xs text-on-surface-variant">No text extracted for this page.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
