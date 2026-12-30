import { useEffect, useState, type ReactNode } from 'react';
import {
  BarChart3,
  Download,
  FileSearch,
  FileUp,
  FolderOpen,
  LayoutGrid,
  Search,
  Smartphone,
} from 'lucide-react';
import type { NavTab } from '../types/financial';
import { InstallModal } from './InstallModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface WorkspaceShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  documentCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  processingMode?: string;
  children: ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'history', label: 'Filings', icon: FolderOpen },
  { id: 'analysis', label: 'Analysis', icon: FileSearch },
  { id: 'metrics', label: 'Metrics', icon: BarChart3 },
  { id: 'upload', label: 'Upload', icon: FileUp },
];

export function WorkspaceShell({
  activeTab,
  onSelectTab,
  documentCount,
  searchQuery,
  onSearchChange,
  processingMode,
  children,
}: WorkspaceShellProps) {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallModal, setShowInstallModal] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') {
        setInstallPrompt(null);
      }
    } else {
      setShowInstallModal(true);
    }
  };

  const engineLabel = processingMode?.toLowerCase().includes('on-device')
    ? 'On-Device · PDF.js'
    : 'CPU · SQLite';

  return (
    <div className="min-h-[100dvh] bg-secondary text-on-surface sm:p-4 lg:p-6 overflow-x-hidden">
      {/* Framed Warm Atelier Application Window */}
      <div className="max-w-7xl mx-auto bg-surface sm:rounded-3xl border-0 sm:border border-outline-variant shadow-lg overflow-hidden flex flex-col lg:flex-row min-h-[100dvh] sm:min-h-[calc(100dvh-2rem)] lg:min-h-[calc(100dvh-3rem)]">
        {/* Left Sidebar Navigation (Desktop & Tablet) */}
        <aside className="w-full lg:w-56 bg-surface-low border-b lg:border-b-0 lg:border-r border-outline-variant p-4 sm:p-5 lg:p-6 flex flex-col justify-between gap-4 lg:gap-8 shrink-0">
          <div className="flex flex-col gap-4 lg:gap-8">
            {/* Brand Mark + Mobile Install/Upload Quick Bar */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onSelectTab('overview')}
                className="flex items-center gap-2.5 px-1 text-left"
              >
                <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                  <rect width="32" height="32" rx="10" fill="#CEA37F" />
                  <path d="M16 7L23 11V21L16 25L9 21V11L16 7Z" stroke="#2D1601" strokeWidth="1.6" />
                  <circle cx="16" cy="16" r="2.5" fill="#2D1601" />
                </svg>
                <span className="font-headline text-[18px] font-semibold text-on-surface tracking-tight">
                  FinSage.
                </span>
              </button>

              {/* Mobile-only Install Phone + Upload buttons in top bar */}
              <div className="flex md:hidden items-center gap-2">
                <button
                  type="button"
                  onClick={handleInstallClick}
                  title="Install FinSage AI on Phone"
                  aria-label="Install FinSage AI on Phone"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-surface-lowest border border-outline-variant text-on-surface text-xs font-semibold"
                >
                  {installPrompt ? (
                    <Download className="w-3.5 h-3.5 text-espresso-dark" />
                  ) : (
                    <Smartphone className="w-3.5 h-3.5 text-espresso-dark" />
                  )}
                  <span>Install</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTab('upload')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary text-on-primary text-xs font-semibold"
                >
                  <FileUp className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
              </div>
            </div>

            {/* Sidebar Navigation Pills (Tablet & Desktop) */}
            <nav
              aria-label="Workspace sections"
              className="hidden md:flex flex-row lg:flex-col gap-1.5 overflow-x-auto"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`flex items-center justify-between gap-2 px-4 py-2.5 rounded-full text-[13px] font-semibold transition-colors shrink-0 ${
                      isActive
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-[18px] h-[18px]" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'history' && (
                      <span
                        className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full font-mono text-[11px] tabular-nums ${
                          isActive
                            ? 'bg-primary-container text-on-primary'
                            : 'bg-surface-variant text-on-surface-variant'
                        }`}
                      >
                        {documentCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Sidebar Utilities */}
          <div className="hidden lg:flex flex-col gap-2 pt-4 border-t border-outline-variant">
            <div className="px-4 py-2.5 rounded-2xl bg-surface-lowest border border-outline-variant">
              <span className="text-[11px] font-semibold text-secondary uppercase tracking-wider">
                Local Engine
              </span>
              <p className="font-mono text-xs text-on-surface mt-0.5">{engineLabel}</p>
            </div>
            <button
              type="button"
              onClick={handleInstallClick}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-full text-on-surface-variant hover:bg-surface-container text-[13px] font-semibold transition-colors"
            >
              <Smartphone className="w-[18px] h-[18px] text-espresso-dark" />
              <span>Install Phone App</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Search & Action Header */}
          <header className="px-4 sm:px-6 lg:px-8 py-3 sm:py-4 border-b border-outline-variant bg-surface-lowest flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-0 w-full md:max-w-md">
              <Search
                className="w-[17px] h-[17px] text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search metrics, sections, or filings..."
                aria-label="Search extracted metrics and filings"
                className="w-full pl-10 pr-4 py-2 rounded-full bg-surface-low border border-outline-variant text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary"
              />
            </div>

            <div className="hidden md:flex items-center gap-2.5">
              <span
                role="status"
                className="hidden xl:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-secondary-container text-on-secondary-container text-xs font-semibold"
              >
                Phase 1 · Deterministic
              </span>

              <button
                type="button"
                onClick={handleInstallClick}
                title="Install FinSage AI on Phone or Desktop"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-outline-variant bg-surface-low hover:bg-surface-container text-on-surface text-[13px] font-semibold transition-colors"
              >
                {installPrompt ? (
                  <Download className="w-4 h-4 text-espresso-dark" />
                ) : (
                  <Smartphone className="w-4 h-4 text-espresso-dark" />
                )}
                <span>Install App</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('upload')}
                className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-primary hover:bg-primary-container text-on-primary text-[13px] font-semibold transition-colors"
              >
                <FileUp className="w-4 h-4" />
                <span>Upload PDF</span>
              </button>
            </div>
          </header>

          {/* Main Workspace Body */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 min-w-0">{children}</main>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-lowest border-t border-outline-variant flex items-center justify-around px-1 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] sm:text-[11px] font-semibold transition-colors ${
                isActive ? 'text-on-primary bg-primary/25' : 'text-on-surface-variant'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-on-primary' : ''}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {showInstallModal && (
        <InstallModal
          canPromptInstall={Boolean(installPrompt)}
          onTriggerPrompt={handleInstallClick}
          onClose={() => setShowInstallModal(false)}
        />
      )}
    </div>
  );
}
