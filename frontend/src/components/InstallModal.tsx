import { Download, Monitor, Smartphone, X } from 'lucide-react';

interface InstallModalProps {
  canPromptInstall: boolean;
  onTriggerPrompt: () => void;
  onClose: () => void;
}

export function InstallModal({ canPromptInstall, onTriggerPrompt, onClose }: InstallModalProps) {
  const currentUrl =
    typeof window !== 'undefined'
      ? window.location.href.split('#')[0]
      : 'https://farhansohail07.github.io/finsage-ai/';

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface-lowest border border-outline-variant rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-secondary font-semibold">
              Installable Standalone App
            </span>
            <h3 className="font-display text-2xl font-semibold text-on-surface mt-0.5">
              Install FinSage AI on Phone &amp; Desktop
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-on-surface-variant hover:bg-surface-container transition-colors"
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
            className="w-full py-3 px-4 rounded-full bg-primary hover:bg-primary-container text-on-primary font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            Install FinSage AI Now (1-Click)
          </button>
        )}

        <div className="space-y-3 text-sm text-on-surface-variant">
          <div className="rounded-xl bg-surface-low border border-outline-variant p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-on-surface">
              <Smartphone className="w-4 h-4 text-espresso-dark" />
              <span>Android &amp; iPhone (Works Offline, No Laptop Needed)</span>
            </div>
            <ol className="text-xs leading-relaxed list-decimal list-inside space-y-1">
              <li>
                Open{' '}
                <code className="font-mono bg-surface-lowest px-1.5 py-0.5 rounded border border-outline-variant break-all">
                  {currentUrl}
                </code>{' '}
                on your phone.
              </li>
              <li>
                <strong>Android (Chrome):</strong> Tap <strong>Install App</strong> (or menu{' '}
                <strong>⋮ → Install app</strong>). Chrome installs it into your App Drawer with the
                terracotta FinSage icon.
              </li>
              <li>
                <strong>iPhone (Safari):</strong> Tap <strong>Share</strong> →{' '}
                <strong>Add to Home Screen</strong> → <strong>Add</strong>.
              </li>
            </ol>
          </div>

          <div className="rounded-xl bg-surface-low border border-outline-variant p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-on-surface">
              <Monitor className="w-4 h-4 text-secondary" />
              <span>Windows / Mac Desktop</span>
            </div>
            <p className="text-xs leading-relaxed">
              On your Windows laptop, double-click the <strong>FinSage AI</strong> Desktop shortcut —
              or in Chrome/Edge click the <strong>Install</strong> icon in the address bar.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
