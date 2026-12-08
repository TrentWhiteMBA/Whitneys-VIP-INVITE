import React, { useCallback, useEffect, useRef, useState } from 'react';
import { getGoldenAppleBlobUrl } from '../lib/appleVideoLoader';

interface AppleTransitionOverlayProps {
  visible: boolean;
  phase: 'in' | 'hold' | 'out';
  label?: string;
  isEntryGate?: boolean;
  onEnterClick?: () => void;
}

export const AppleTransitionOverlay: React.FC<AppleTransitionOverlayProps> = ({
  visible,
  phase,
  label,
  isEntryGate = false,
  onEnterClick,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [videoBlocked, setVideoBlocked] = useState(false);

  useEffect(() => {
    let mounted = true;
    void getGoldenAppleBlobUrl().then((url) => {
      if (mounted && url) {
        setBlobUrl(url);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const attemptPlay = useCallback(() => {
    const vid = videoRef.current;
    if (!vid || !visible || videoBlocked) return;
    if (typeof document !== 'undefined' && document.hidden) return;

    vid.defaultMuted = true;
    vid.muted = true;
    vid.playsInline = true;
    vid.setAttribute('muted', '');
    vid.setAttribute('playsinline', '');
    vid.setAttribute('webkit-playsinline', '');

    if (vid.paused) {
      const p = vid.play();
      if (p !== undefined) {
        p.catch(() => {
          // Handled cleanly by animated WebP fallback underneath
        });
      }
    }
  }, [visible, videoBlocked]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !blobUrl || videoBlocked) return;

    vid.defaultMuted = true;
    vid.muted = true;
    vid.playsInline = true;
    vid.setAttribute('muted', '');
    vid.setAttribute('playsinline', '');
    vid.setAttribute('webkit-playsinline', '');

    if (!visible) {
      if (!vid.paused) {
        try {
          vid.pause();
        } catch {
          // ignore
        }
      }
      return;
    }

    if (phase === 'in') {
      try {
        if (vid.readyState >= 1) {
          vid.currentTime = 0;
        }
      } catch {
        // ignore seek errors before metadata loads
      }
    }

    attemptPlay();

    // If OS (e.g., iOS Low Power Mode) keeps <video> paused, unmount <video> so the live animated WebP takes over seamlessly
    const checkTimer = window.setTimeout(() => {
      if (videoRef.current && videoRef.current.paused && !document.hidden) {
        setVideoBlocked(true);
      }
    }, 1600);

    return () => {
      window.clearTimeout(checkTimer);
    };
  }, [visible, phase, blobUrl, videoBlocked, attemptPlay]);

  // Resume playback when switching to a background tab, returning from Home Screen, or on first touch
  useEffect(() => {
    if (!visible || !blobUrl || videoBlocked) return;

    const handleResume = () => attemptPlay();

    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('focus', handleResume);
    window.addEventListener('pageshow', handleResume);
    window.addEventListener('touchstart', handleResume, { passive: true });
    window.addEventListener('pointerdown', handleResume, { passive: true });

    return () => {
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('focus', handleResume);
      window.removeEventListener('pageshow', handleResume);
      window.removeEventListener('touchstart', handleResume);
      window.removeEventListener('pointerdown', handleResume);
    };
  }, [visible, blobUrl, videoBlocked, attemptPlay]);

  const isOpaque = visible && phase !== 'out';

  return (
    <div
      aria-hidden={!visible}
      onClick={isEntryGate ? onEnterClick : undefined}
      role={isEntryGate ? 'button' : undefined}
      tabIndex={isEntryGate && visible ? 0 : undefined}
      onKeyDown={
        isEntryGate
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onEnterClick?.();
              }
            }
          : undefined
      }
      aria-label={isEntryGate ? 'Tap the Golden Apple to enter the celebration' : undefined}
      className={`fixed inset-0 z-50 bg-[#060908] flex flex-col items-center justify-center transition-opacity duration-[1100ms] ease-in-out ${
        isOpaque
          ? `opacity-100 pointer-events-auto ${isEntryGate ? 'cursor-pointer' : ''}`
          : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
        {/* Static Golden Apple immediate paint before animated WebP/MP4 arrives */}
        <img
          src="/assets/aistudio/IMG_4225_c7496ffe.jpeg"
          alt=""
          aria-hidden="true"
          className="absolute w-[300px] sm:w-[340px] aspect-square object-contain pointer-events-none select-none"
        />

        {/* Guaranteed-animating WebP layer (works in iOS Low Power Mode, standalone PWAs, and background tabs) */}
        <img
          src="/golden-apple.webp"
          alt="Animated 24k Golden Apple"
          className="relative z-10 w-full h-full object-cover max-w-[560px] mx-auto pointer-events-none select-none"
        />

        {/* Full-resolution 24fps Blob-backed MP4 layer (never opacity-0 so WebKit never suppresses playback) */}
        {blobUrl && !videoBlocked && (
          <video
            ref={videoRef}
            src={blobUrl}
            autoPlay
            loop
            muted
            playsInline
            disableRemotePlayback
            preload="auto"
            onLoadedData={attemptPlay}
            onCanPlay={attemptPlay}
            onError={() => setVideoBlocked(true)}
            className="absolute inset-0 z-10 w-full h-full object-cover max-w-[560px] mx-auto pointer-events-none select-none"
          />
        )}

        {/* Soft radial vignette overlay framing the video seamlessly into #060908 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              'radial-gradient(ellipse 68% 72% at 50% 50%, transparent 48%, rgba(6, 9, 8, 0.85) 82%, #060908 100%)',
          }}
        />

        {/* Entry Gate Prompt or Screen Transition Caption */}
        {isEntryGate ? (
          <div className="absolute bottom-10 inset-x-0 z-30 flex flex-col items-center gap-2 px-6">
            <span className="unlock-pill-pulse min-h-[44px] px-6 py-2.5 rounded-full bg-gradient-to-r from-[#0D2B22]/90 via-[#143D30]/90 to-[#0D2B22]/90 border border-[#F5B800]/80 text-[#FFF8C4] font-display font-semibold text-xs sm:text-[13px] tracking-[0.16em] uppercase flex items-center justify-center">
              Tap the Apple to Enter
            </span>
          </div>
        ) : (
          label && (
            <div className="absolute bottom-10 inset-x-0 z-30 flex justify-center px-6">
              <p className="font-display text-xs sm:text-sm tracking-[0.26em] uppercase text-[#FFF8C4]/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                {label}
              </p>
            </div>
          )
        )}
      </div>
    </div>
  );
};
