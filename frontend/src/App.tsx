import { useCallback, useEffect, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { WorkspaceShell } from './components/WorkspaceShell';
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
  const [searchQuery, setSearchQuery] = useState<string>('');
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
    <WorkspaceShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      documentCount={overview?.total_documents ?? 0}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      processingMode={overview?.processing_mode}
    >
      {loading && !overview ? (
        <div className="flex items-center justify-center h-64 gap-3 text-on-surface">
          <Loader2 className="w-5 h-5 animate-spin text-espresso-dark" />
          <span className="text-sm font-medium">Loading FinSage AI Workspace...</span>
        </div>
      ) : error && !overview ? (
        <div className="max-w-xl mx-auto mt-12 rounded-2xl bg-surface-lowest border border-error/30 p-6 text-center space-y-4">
          <p className="text-error font-semibold">Workspace Connection Error</p>
          <p className="text-sm text-on-surface-variant">{error}</p>
          <button
            onClick={loadOverview}
            className="px-5 py-2.5 rounded-full bg-primary hover:bg-primary-container text-on-primary text-sm font-semibold inline-flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Retry Connection
          </button>
        </div>
      ) : overview ? (
        <>
          {activeTab === 'overview' && (
            <OverviewPage
              overview={overview}
              searchQuery={searchQuery}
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
              searchQuery={searchQuery}
              onSelectDocId={(id) => {
                setSelectedDocId(id);
                setTargetPage(1);
              }}
            />
          )}
          {activeTab === 'metrics' && (
            <MetricsPage documents={overview.documents} searchQuery={searchQuery} />
          )}
          {activeTab === 'history' && (
            <HistoryPage
              documents={overview.documents}
              searchQuery={searchQuery}
              onInspectDocument={handleInspectDocument}
              onRefresh={loadOverview}
            />
          )}
        </>
      ) : null}
    </WorkspaceShell>
  );
}

export default App;
