import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Download,
  FileSearch,
  FileUp,
  History,
  LayoutDashboard,
  Smartphone,
} from 'lucide-react';
import type { NavTab } from '../types/financial';
import { InstallModal } from './InstallModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface TopNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  documentCount: number;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'upload', label: 'Upload', icon: FileUp },
  { id: 'analysis', label: 'Analysis', icon: FileSearch },
  { id: 'metrics', label: 'Metrics', icon: BarChart3 },
  { id: 'history', label: 'History', icon: History },
];

export function TopNav({ activeTab, onSelectTab, documentCount }: TopNavProps) {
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

  return (
    <>
      <header className="bg-surface-lowest border-b border-outline-variant sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Geometric Hexagonal Brand Mark */}
          <button
            onClick={() => onSelectTab('overview')}
            className="flex items-center gap-2 shrink-0 text-left"
          >
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true" className="sm:w-8 sm:h-8">
              <path d="M16 2L28 9V23L16 30L4 23V9L16 2Z" stroke="#C59B5F" strokeWidth="1.75" fill="#0A1F38" />
              <path d="M16 8L22.5 11.75V19.25L16 23L9.5 19.25V11.75L16 8Z" stroke="#C59B5F" strokeWidth="1.25" />
              <path d="M16 15.5V23M16 15.5L22.5 11.75M16 15.5L9.5 11.75" stroke="#C59B5F" strokeWidth="1.25" />
            </svg>
            <div className="flex flex-col">
              <span className="font-title text-[14px] sm:text-[15px] font-semibold text-on-surface tracking-wide leading-none">
                FINSAGE AI
              </span>
              <span className="hidden xs:block sm:block font-body text-[10px] sm:text-[11px] font-medium text-on-surface-variant leading-none mt-1">
                Financial Intelligence
              </span>
            </div>
          </button>

          {/* Desktop Navigation Tabs */}
          <nav aria-label="Primary workspace navigation" className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`inline-flex items-center gap-1.5 py-5 text-[13px] font-semibold border-b-2 transition-colors ${
                    isActive
                      ? 'text-navy-deep border-navy-deep'
                      : 'text-on-surface-variant border-transparent hover:text-on-surface'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'history' && (
                    <span className="text-[11px] font-mono px-1.5 py-0.5 rounded-full bg-surface-low text-on-surface-variant border border-outline-variant">
                      {documentCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <span
              role="status"
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-low border border-outline-variant text-on-surface-variant text-[11px] font-mono"
            >
              <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
              SQLite · Local CPU
            </span>

            <button
              type="button"
              onClick={handleInstallClick}
              title="Install FinSage AI on Desktop or Phone"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-md border border-outline-variant bg-surface-lowest hover:bg-surface-low text-navy-deep text-xs font-semibold transition-colors"
            >
              {installPrompt ? <Download className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Install App</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('upload')}
              className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-md bg-navy-deep hover:bg-navy-muted text-white text-xs sm:text-[13px] font-semibold transition-colors"
            >
              <span className="sm:hidden">Upload PDF</span>
              <span className="hidden sm:inline">Upload 10-K PDF</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (WhatsApp-like on Phones) */}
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
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                isActive ? 'text-navy-deep font-semibold' : 'text-on-surface-variant'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-champagne-gold' : ''}`} />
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
    </>
  );
}
