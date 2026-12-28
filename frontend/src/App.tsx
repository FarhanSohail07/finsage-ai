import { useCallback, useEffect, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { TopNav } from './components/TopNav';
import { AnalysisPage } from './pages/AnalysisPage';
import { HistoryPage } from './pages/HistoryPage';
import { MetricsPage } from './pages/MetricsPage';
import { OverviewPage } from './pages/OverviewPage';
import { UploadPage } from './pages/UploadPage';
import { fetchDashboardOverview } from './services/api';
import type { DashboardOverview, DocumentDetail, NavTab } from './types/financial';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [selectedDocId, setSelectedDocId] = useState<number | null>(null);
  const [targetPage, setTargetPage] = useState<number>(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDashboardOverview();
      setOverview(data);
      if (data.documents.length > 0 && selectedDocId === null) {
        setSelectedDocId(data.documents[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach FinSage AI backend.');
    } finally {
      setLoading(false);
    }
  }, [selectedDocId]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleInspectDocument = (docId: number, page = 1) => {
    setSelectedDocId(docId);
    setTargetPage(page);
    setActiveTab('analysis');
  };

  const handleUploadSuccess = (doc: DocumentDetail) => {
    setSelectedDocId(doc.id);
    setTargetPage(1);
    loadOverview();
    setActiveTab('analysis');
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-surface text-on-surface overflow-x-hidden">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        documentCount={overview?.total_documents ?? 0}
      />

      <main className="flex-1 w-full min-w-0 pb-24 md:pb-12">
        {loading && !overview ? (
          <div className="flex items-center justify-center h-64 gap-3 text-navy-deep">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm font-medium">Connecting to FinSage AI Backend...</span>
          </div>
        ) : error && !overview ? (
          <div className="max-w-xl mx-auto mt-12 rounded-2xl bg-surface-lowest border border-error/30 p-6 text-center space-y-4">
            <p className="text-error font-semibold">Backend Connection Error</p>
            <p className="text-sm text-on-surface-variant">{error}</p>
            <button
              onClick={loadOverview}
              className="px-4 py-2 rounded-md bg-navy-deep hover:bg-navy-muted text-white text-sm font-medium inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Retry Connection
            </button>
          </div>
        ) : overview ? (
          <>
            {activeTab === 'overview' && (
              <OverviewPage
                overview={overview}
                onInspectDocument={handleInspectDocument}
                onNavigate={setActiveTab}
                onSamplesLoaded={loadOverview}
              />
            )}
            {activeTab === 'upload' && (
              <UploadPage
                onUploadSuccess={handleUploadSuccess}
                onSamplesLoaded={loadOverview}
              />
            )}
            {activeTab === 'analysis' && (
              <AnalysisPage
                documents={overview.documents}
                selectedDocId={selectedDocId}
                initialPage={targetPage}
                onSelectDocId={(id) => {
                  setSelectedDocId(id);
                  setTargetPage(1);
                }}
              />
            )}
            {activeTab === 'metrics' && <MetricsPage documents={overview.documents} />}
            {activeTab === 'history' && (
              <HistoryPage
                documents={overview.documents}
                onInspectDocument={handleInspectDocument}
                onRefresh={loadOverview}
              />
            )}
          </>
        ) : null}
      </main>

      {/* Deep Navy Editorial Footer */}
      <footer className="hidden md:block bg-navy-deep text-white border-t border-navy-muted">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="font-title font-semibold tracking-wide">FINSAGE AI</span>
            <span className="text-slate-400">Phase 1 · Local Financial Document Intelligence</span>
          </div>
          <div className="flex items-center gap-4 font-mono text-slate-300">
            <span>FastAPI + SQLite + pypdf</span>
            <span className="text-champagne-gold">16 GB RAM CPU-Ready</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
