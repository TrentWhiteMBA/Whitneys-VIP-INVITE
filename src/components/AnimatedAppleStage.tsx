import React, { useCallback, useEffect, useRef, useState } from 'react';
import { getGoldenAppleBlobUrl } from '../lib/appleVideoLoader';
import { MusicCircleButton } from './YouTubeSoundtrack';

interface AnimatedAppleStageProps {
  isPlaying: boolean;
  isMuted: boolean;
  onToggleMusic: () => void;
  compact?: boolean;
  active?: boolean;
  mountVideo?: boolean;
}

export const AnimatedAppleStage: React.FC<AnimatedAppleStageProps> = ({
  isPlaying,
  isMuted,
  onToggleMusic,
  compact = false,
  active = true,
  mountVideo = true,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [videoBlocked, setVideoBlocked] = useState(false);

  useEffect(() => {
    if (!mountVideo) return;
    let mounted = true;
    void getGoldenAppleBlobUrl().then((url) => {
      if (mounted && url) {
        setBlobUrl(url);
      }
    });
    return () => {
      mounted = false;
    };
  }, [mountVideo]);

  const attemptPlay = useCallback(() => {
    const vid = videoRef.current;
    if (!vid || !active || !mountVideo || videoBlocked) return;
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
          // Animated WebP layer remains active if playback is blocked
        });
      }
    }
  }, [active, mountVideo, videoBlocked]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !blobUrl || videoBlocked) return;

    vid.defaultMuted = true;
    vid.muted = true;
    vid.playsInline = true;
    vid.setAttribute('muted', '');
    vid.setAttribute('playsinline', '');
    vid.setAttribute('webkit-playsinline', '');

    if (!active) {
      if (!vid.paused) {
        try {
          vid.pause();
        } catch {
          // ignore
        }
      }
      return;
    }

    attemptPlay();

    const checkTimer = window.setTimeout(() => {
      if (videoRef.current && videoRef.current.paused && !document.hidden) {
        setVideoBlocked(true);
      }
    }, 1600);

    return () => {
      window.clearTimeout(checkTimer);
    };
  }, [active, mountVideo, blobUrl, videoBlocked, attemptPlay]);

  useEffect(() => {
    if (!active || !mountVideo || !blobUrl || videoBlocked) return;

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
  }, [active, mountVideo, blobUrl, videoBlocked, attemptPlay]);

  return (
    <div className="relative flex flex-col items-center w-full mx-auto">
      {/* Small Circular Music Player Icon Staged Right Above the Apple's Border */}
      <div className="relative z-20 -mb-5">
        <MusicCircleButton
          isPlaying={isPlaying}
          isMuted={isMuted}
          onToggle={onToggleMusic}
        />
      </div>

      {/* Animated Golden Apple Video Bordered Frame */}
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-[#D4AF37]/75 bg-[#060908] shadow-[0_18px_50px_rgba(0,0,0,0.82),0_0_32px_rgba(245,184,0,0.16)] ${
          compact
            ? 'max-w-[220px] aspect-[4/4.1]'
            : 'max-w-[250px] sm:max-w-[295px] aspect-[4/4.2]'
        }`}
      >
        {/* Static Golden Apple instant paint */}
        <img
          src="/apple-touch-icon.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        />

        {/* Guaranteed-animating WebP layer */}
        <img
          src="/golden-apple.webp"
          alt="Animated 24k Golden Apple with floating gold dust"
          className="relative z-10 w-full h-full object-cover object-center scale-[1.08] pointer-events-none select-none"
        />

        {/* Full-resolution 24fps Blob-backed MP4 layer (never opacity-0) */}
        {mountVideo && blobUrl && !videoBlocked && (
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
            aria-label="Animated 24k Golden Apple with floating gold dust"
            className="absolute inset-0 z-10 w-full h-full object-cover object-center scale-[1.08] pointer-events-none select-none"
          />
        )}

        {/* Subtle inner gold hairline glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[6px] z-20 rounded-[12px] border border-[#FFF8C4]/20"
        />
      </div>
    </div>
  );
};
