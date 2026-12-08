import React, { useState } from 'react';
import { Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (isInstallable) {
            void install();
          } else {
            setShowGuide(true);
          }
        }}
        className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#060908]/75 border border-[#D4AF37]/50 text-[#FAF6EC]/90 font-display font-semibold text-xs tracking-[0.08em] uppercase hover:border-[#FFF8C4] hover:text-[#FFF8C4] active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF8C4]"
      >
        <Smartphone className="w-4 h-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
        <span>Save to Home Screen</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#D4AF37]/70 bg-gradient-to-b from-[#0D2B22] to-[#060908] p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.85)] relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              aria-label="Close instructions"
              className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center text-[#FAF6EC]/70 hover:text-[#FFF8C4] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <img
              src="/apple-touch-icon.png"
              alt="36 Candles Golden Apple Home Screen Icon"
              className="w-16 h-16 rounded-2xl mx-auto mb-3 border border-[#D4AF37]/60 shadow-[0_8px_24px_rgba(0,0,0,0.6)]"
            />

            <h3
              id="pwa-guide-title"
              className="font-display font-bold text-base tracking-[0.1em] uppercase gold-chrome-text"
            >
              Save to Home Screen
            </h3>

            {isIOS ? (
              <p className="mt-3 font-luxury-serif text-[15px] leading-relaxed text-[#FAF6EC]/90">
                1. Tap the <Share className="inline w-4 h-4 mx-0.5 text-[#F5B800]" aria-hidden="true" />{' '}
                <strong>Share</strong> button in Safari.
                <br />
                2. Scroll down and tap <strong>Add to Home Screen</strong> to add the Golden Apple icon.
              </p>
            ) : (
              <p className="mt-3 font-luxury-serif text-[15px] leading-relaxed text-[#FAF6EC]/90">
                Open your browser menu and select <strong>Add to Home screen</strong> or{' '}
                <strong>Install app</strong> to save the Golden Apple icon.
              </p>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-lg bg-gradient-to-r from-[#D4AF37] via-[#F5B800] to-[#D4AF37] text-[#060908] font-display font-bold text-xs tracking-[0.1em] uppercase cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
