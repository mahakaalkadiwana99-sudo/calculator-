import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
      >
        {isInstallable ? (
          <>
            <Download className="h-3.5 w-3.5 text-slate-700" aria-hidden="true" />
            <span>Install App</span>
          </>
        ) : (
          <>
            <Smartphone className="h-3.5 w-3.5 text-slate-700" aria-hidden="true" />
            <span>Install on Phone</span>
          </>
        )}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="install-guide-title" className="text-base font-semibold text-slate-900">
                  {isIOS ? 'Install RiskDesk on iPhone / iPad' : 'Install RiskDesk on Your Phone'}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Opens fullscreen like a regular app and works offline.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-700">
                <li>
                  <span className="font-semibold text-slate-900">1.</span> Open this link in{' '}
                  <span className="font-medium">Safari</span> on your iPhone or iPad.
                </li>
                <li>
                  <span className="font-semibold text-slate-900">2.</span> Tap the{' '}
                  <span className="font-medium">Share</span> button at the bottom toolbar.
                </li>
                <li>
                  <span className="font-semibold text-slate-900">3.</span> Scroll down and tap{' '}
                  <span className="font-medium">Add to Home Screen</span>, then tap{' '}
                  <span className="font-medium">Add</span>.
                </li>
              </ol>
            ) : (
              <div className="mt-4 space-y-4 text-sm text-slate-700">
                <div>
                  <h3 className="text-xs font-semibold text-slate-900">Android (Chrome)</h3>
                  <ol className="mt-1.5 space-y-1.5 text-sm text-slate-700">
                    <li>1. Open the app URL in Chrome.</li>
                    <li>
                      2. Tap the <span className="font-medium">menu (⋮)</span> at top-right.
                    </li>
                    <li>
                      3. Tap <span className="font-medium">Install app</span> or{' '}
                      <span className="font-medium">Add to Home screen</span>.
                    </li>
                  </ol>
                </div>
                <div className="border-t border-slate-100 pt-3">
                  <h3 className="text-xs font-semibold text-slate-900">iPhone / iPad (Safari)</h3>
                  <ol className="mt-1.5 space-y-1.5 text-sm text-slate-700">
                    <li>1. Open the app URL in Safari.</li>
                    <li>
                      2. Tap <span className="font-medium">Share</span> →{' '}
                      <span className="font-medium">Add to Home Screen</span>.
                    </li>
                  </ol>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[40px] w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
