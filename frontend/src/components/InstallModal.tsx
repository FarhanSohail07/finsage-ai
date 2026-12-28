import { Download, Monitor, Smartphone, X } from 'lucide-react';

interface InstallModalProps {
  canPromptInstall: boolean;
  onTriggerPrompt: () => void;
  onClose: () => void;
}

export function InstallModal({ canPromptInstall, onTriggerPrompt, onClose }: InstallModalProps) {
  const currentUrl = typeof window !== 'undefined' ? window.location.origin : 'http://127.0.0.1:8000';

  return (
    <div className="fixed inset-0 z-50 bg-navy-deep/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface-lowest border border-outline-variant rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-secondary font-semibold">
              Installable App (PWA)
            </span>
            <h3 className="font-display text-2xl font-semibold text-navy-deep mt-0.5">
              Use FinSage AI Like WhatsApp
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-low"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {canPromptInstall && (
          <button
            onClick={() => {
              onTriggerPrompt();
              onClose();
            }}
            className="w-full py-3 px-4 rounded-lg bg-navy-deep hover:bg-navy-muted text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4 text-champagne-gold" />
            Install FinSage AI Now (1-Click)
          </button>
        )}

        <div className="space-y-3 text-sm text-on-surface-variant">
          <div className="rounded-xl bg-surface-low border border-outline-variant p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-navy-deep">
              <Monitor className="w-4 h-4 text-secondary" />
              <span>Windows / Mac Desktop</span>
            </div>
            <p className="text-xs leading-relaxed">
              In Chrome or Edge, click the <strong>Install FinSage AI</strong> icon in the right side of the
              address bar (or run <code className="font-mono bg-white px-1.5 py-0.5 rounded">Launch_FinSage_AI.bat</code> for the native desktop window).
            </p>
          </div>

          <div className="rounded-xl bg-surface-low border border-outline-variant p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-navy-deep">
              <Smartphone className="w-4 h-4 text-secondary" />
              <span>Android &amp; iPhone (Same Wi-Fi)</span>
            </div>
            <ol className="text-xs leading-relaxed list-decimal list-inside space-y-1">
              <li>
                On your PC, double-click <code className="font-mono bg-white px-1.5 py-0.5 rounded">Launch_Network_Server.bat</code> — it shows your Wi-Fi URL (e.g. <code className="font-mono bg-white px-1 rounded">http://192.168.x.x:8000</code>).
              </li>
              <li>Open that URL on your phone&apos;s browser (currently: <code className="font-mono">{currentUrl}</code>).</li>
              <li>
                <strong>Android (Chrome):</strong> Tap menu (⋮) → <strong>Add to Home screen</strong> / <strong>Install app</strong>.
              </li>
              <li>
                <strong>iPhone (Safari):</strong> Tap <strong>Share</strong> → <strong>Add to Home Screen</strong>.
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
