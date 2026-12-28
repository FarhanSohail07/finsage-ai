import { useEffect, useState } from 'react';
import { BookOpen, FileText, Loader2, Tag } from 'lucide-react';
import { fetchDocumentDetail } from '../services/api';
import type { DocumentDetail, DocumentSummary } from '../types/financial';

interface AnalysisPageProps {
  documents: DocumentSummary[];
  selectedDocId: number | null;
  initialPage?: number;
  onSelectDocId: (id: number) => void;
}

export function AnalysisPage({
  documents,
  selectedDocId,
  initialPage = 1,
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <div className="rounded-2xl bg-surface-lowest border border-outline-variant p-8 text-center">
          <p className="text-navy-deep font-medium">No documents available for analysis.</p>
        </div>
      </div>
    );
  }

  const currentPageObj = detail?.pages.find((p) => p.page_number === activePage) ?? detail?.pages[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-secondary font-semibold">
            Document Analysis
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-navy-deep mt-0.5">
            Section Navigator &amp; Page Evidence
          </h2>
        </div>

        <select
          value={effectiveId ?? ''}
          onChange={(e) => onSelectDocId(Number(e.target.value))}
          className="w-full md:w-auto max-w-full rounded-lg bg-surface-lowest border border-outline-variant px-3.5 py-2 text-sm font-medium text-navy-deep focus:outline-none focus:border-navy-deep"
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
        <div className="flex items-center gap-2 text-navy-deep text-sm py-8">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading document analysis...
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-[#FFDAD6] border border-error/30 px-4 py-3 text-sm text-error">
          {error}
        </div>
      )}

      {detail && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 min-w-0 space-y-6">
            <div className="rounded-2xl bg-surface-lowest border border-outline-variant p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-semibold text-navy-deep flex items-center gap-2">
                  <FileText className="w-4 h-4 text-secondary" />
                  Document Summary
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface-low text-on-surface-variant border border-outline-variant">
                  {detail.summary_method}
                </span>
              </div>
              <pre className="whitespace-pre-wrap break-words font-body text-xs text-on-surface-variant leading-relaxed bg-surface-low rounded-xl p-3.5 border border-outline-variant">
                {detail.summary || 'No summary generated.'}
              </pre>
            </div>

            <div className="rounded-2xl bg-surface-lowest border border-outline-variant p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-navy-deep flex items-center gap-2 mb-3">
                <Tag className="w-4 h-4 text-secondary" />
                Identified Sections ({detail.sections.length})
              </h3>
              {detail.sections.length === 0 ? (
                <p className="text-xs text-on-surface-variant">No standard financial headings detected.</p>
              ) : (
                <div className="space-y-2.5">
                  {detail.sections.map((sec) => (
                    <button
                      key={sec.id}
                      onClick={() => setActivePage(sec.page_start)}
                      className="w-full text-left rounded-xl bg-surface-low hover:bg-surface-container border border-outline-variant p-3 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-navy-deep truncate">{sec.title}</span>
                        <span className="text-[11px] font-mono shrink-0 px-2 py-0.5 rounded bg-navy-deep text-white">
                          p. {sec.page_start}
                        </span>
                      </div>
                      {sec.excerpt && (
                        <p className="text-[11px] text-on-surface-variant mt-1 line-clamp-2 break-words">{sec.excerpt}</p>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 min-w-0 rounded-2xl bg-surface-lowest border border-outline-variant p-4 sm:p-5 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-surface-container">
              <h3 className="text-sm font-semibold text-navy-deep flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-secondary" />
                Extracted Page Content ({detail.word_count.toLocaleString()} words)
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                {detail.pages.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setActivePage(p.page_number)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono font-medium transition-colors ${
                      activePage === p.page_number
                        ? 'bg-navy-deep text-white'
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
