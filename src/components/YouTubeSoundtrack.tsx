import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

// Fever (2003 Hi-Fi Instrumental w/ Background Vocals)
const FEVER_VIDEO_ID = 'VO6ZfFuc8MM';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (vol: number) => void;
  getPlayerState: () => number;
  getIframe?: () => HTMLIFrameElement | null;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          videoId?: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
            onError?: (event: { data: number; target: YTPlayerInstance }) => void;
          };
        }
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export interface SoundtrackState {
  isPlaying: boolean;
  isMuted: boolean;
  startWithSound: () => void;
  togglePlayMute: () => void;
}

export function useFeverSoundtrack(): SoundtrackState {
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const playerReadyRef = useRef(false);
  const isMutedRef = useRef(false);
  const isPlayingRef = useRef(false);
  const userPausedRef = useRef(false);
  const pendingUnmutedPlayRef = useRef(false);
  const verifyTimerRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    let mounted = true;

    // YouTube requires >= 200x113 dimensions and non-zero opacity inside viewport to permit playback
    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText =
      'position:fixed;bottom:0;right:0;width:200px;height:113px;opacity:0.015;pointer-events:none;overflow:hidden;z-index:0;';

    const iframe = document.createElement('iframe');
    iframe.id = 'fever-yt-player';
    iframe.width = '200';
    iframe.height = '113';
    iframe.title = 'Fever Background Soundtrack';
    iframe.setAttribute(
      'allow',
      'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
    );
    iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    iframe.setAttribute('playsinline', '1');

    const params = new URLSearchParams({
      enablejsapi: '1',
      autoplay: '1',
      mute: '0',
      controls: '0',
      disablekb: '1',
      fs: '0',
      iv_load_policy: '3',
      loop: '1',
      modestbranding: '1',
      playlist: FEVER_VIDEO_ID,
      playsinline: '1',
      rel: '0',
      origin: window.location.origin,
    });
    iframe.src = `https://www.youtube.com/embed/${FEVER_VIDEO_ID}?${params.toString()}`;

    host.appendChild(iframe);
    document.body.appendChild(host);

    const syncFromPlayer = (player: YTPlayerInstance) => {
      try {
        const state = player.getPlayerState();
        const muted = player.isMuted();
        const playing = state === 1;
        isPlayingRef.current = playing;
        isMutedRef.current = muted;
        setIsPlaying(playing);
        setIsMuted(muted);
        if (playing && !muted) {
          cleanupGestureListeners();
        }
      } catch {
        // ignore
      }
    };

    const unlockUnmutedOnGesture = (e: Event) => {
      if (userPausedRef.current) return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest?.('[data-music-control="true"]')) return;

      window.clearTimeout(verifyTimerRef.current);

      const player = playerRef.current;
      if (!player || !playerReadyRef.current) {
        pendingUnmutedPlayRef.current = true;
        return;
      }

      try {
        player.unMute();
        player.setVolume(85);
        player.playVideo();
        // Keep gesture listeners attached until onStateChange confirms state === 1 && !isMuted
        window.setTimeout(() => {
          if (mounted) syncFromPlayer(player);
        }, 250);
      } catch {
        pendingUnmutedPlayRef.current = true;
      }
    };

    const cleanupGestureListeners = () => {
      window.removeEventListener('touchend', unlockUnmutedOnGesture);
      window.removeEventListener('pointerdown', unlockUnmutedOnGesture);
      window.removeEventListener('click', unlockUnmutedOnGesture);
      window.removeEventListener('keydown', unlockUnmutedOnGesture);
    };

    window.addEventListener('touchend', unlockUnmutedOnGesture, { passive: true });
    window.addEventListener('pointerdown', unlockUnmutedOnGesture, { passive: true });
    window.addEventListener('click', unlockUnmutedOnGesture, { passive: true });
    window.addEventListener('keydown', unlockUnmutedOnGesture);

    const initPlayer = () => {
      if (!mounted || !window.YT?.Player) return;

      playerRef.current = new window.YT.Player(iframe, {
        events: {
          onReady: (e) => {
            if (!mounted) return;
            playerReadyRef.current = true;

            try {
              e.target.setVolume(85);
              e.target.unMute();
              e.target.playVideo();
            } catch {
              // ignore
            }

            if (pendingUnmutedPlayRef.current && !userPausedRef.current) {
              pendingUnmutedPlayRef.current = false;
            }

            // Allow time to buffer before checking if browser blocked unmuted autoplay
            verifyTimerRef.current = window.setTimeout(() => {
              if (!mounted || userPausedRef.current) return;
              try {
                const state = e.target.getPlayerState();
                if (state === 1) {
                  const muted = e.target.isMuted();
                  isPlayingRef.current = true;
                  isMutedRef.current = muted;
                  setIsPlaying(true);
                  setIsMuted(muted);
                  if (!muted) {
                    cleanupGestureListeners();
                  }
                } else if (state !== 3) {
                  // Browser policy blocked unmuted autoplay; start muted stream so first touch unmutes instantly
                  e.target.mute();
                  e.target.playVideo();
                  isMutedRef.current = true;
                  setIsMuted(true);
                }
              } catch {
                // ignore
              }
            }, 2200);
          },
          onStateChange: (e) => {
            if (!mounted) return;
            if (e.data === 0) {
              // Ended: replay loop
              e.target.playVideo();
            } else if (e.data === 1) {
              const muted = e.target.isMuted();
              isPlayingRef.current = true;
              isMutedRef.current = muted;
              setIsPlaying(true);
              setIsMuted(muted);
              if (!muted) {
                cleanupGestureListeners();
              }
            } else if (e.data === 2) {
              isPlayingRef.current = false;
              setIsPlaying(false);
            }
          },
          onError: () => {
            if (!mounted) return;
            isPlayingRef.current = false;
            setIsPlaying(false);
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        initPlayer();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        s.async = true;
        document.head.appendChild(s);
      }
    }

    return () => {
      mounted = false;
      playerReadyRef.current = false;
      window.clearTimeout(verifyTimerRef.current);
      cleanupGestureListeners();
      try {
        playerRef.current?.destroy();
      } catch {
        // ignore
      }
      host.remove();
    };
  }, []);

  const startWithSound = useCallback(() => {
    userPausedRef.current = false;
    window.clearTimeout(verifyTimerRef.current);

    const player = playerRef.current;
    if (!player || !playerReadyRef.current) {
      pendingUnmutedPlayRef.current = true;
      return;
    }

    try {
      player.unMute();
      player.setVolume(85);
      player.playVideo();
      isMutedRef.current = false;
      setIsMuted(false);
    } catch {
      pendingUnmutedPlayRef.current = true;
    }
  }, []);

  const togglePlayMute = useCallback(() => {
    const player = playerRef.current;
    if (!player || !playerReadyRef.current) {
      userPausedRef.current = false;
      pendingUnmutedPlayRef.current = true;
      return;
    }

    let actuallyPlayingAudibly = false;
    try {
      actuallyPlayingAudibly = player.getPlayerState() === 1 && !player.isMuted();
    } catch {
      actuallyPlayingAudibly = isPlayingRef.current && !isMutedRef.current;
    }

    if (!actuallyPlayingAudibly) {
      userPausedRef.current = false;
      isMutedRef.current = false;
      isPlayingRef.current = true;
      setIsMuted(false);
      setIsPlaying(true);
      try {
        player.unMute();
        player.setVolume(85);
        player.playVideo();
      } catch {
        // ignore
      }
    } else {
      userPausedRef.current = true;
      isMutedRef.current = true;
      isPlayingRef.current = false;
      setIsMuted(true);
      setIsPlaying(false);
      try {
        player.mute();
        player.pauseVideo();
      } catch {
        // ignore
      }
    }
  }, []);

  return { isPlaying, isMuted, startWithSound, togglePlayMute };
}

interface MusicCircleButtonProps {
  isPlaying: boolean;
  isMuted: boolean;
  onToggle: () => void;
}

export const MusicCircleButton: React.FC<MusicCircleButtonProps> = ({
  isPlaying,
  isMuted,
  onToggle,
}) => {
  const active = isPlaying && !isMuted;

  return (
    <button
      type="button"
      data-music-control="true"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-label={
        active
          ? 'Mute Fever (2003 Hi-Fi Instrumental w/ Background Vocals)'
          : 'Play Fever (2003 Hi-Fi Instrumental w/ Background Vocals)'
      }
      aria-pressed={active}
      title={
        active
          ? 'Fever (2003 Hi-Fi Instrumental w/ Background Vocals) • Tap to Mute'
          : 'Tap to Play Fever with Sound'
      }
      className={`relative w-11 h-11 rounded-full flex items-center justify-center border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF8C4] ${
        active
          ? 'bg-[#0D2B22]/95 border-[#F5B800] text-[#FFF8C4] shadow-[0_0_20px_rgba(245,184,0,0.45)]'
          : 'bg-[#091C16]/95 border-[#D4AF37]/80 text-[#FAF6EC]/85 shadow-[0_0_16px_rgba(245,184,0,0.28)] unlock-pill-pulse'
      }`}
    >
      {active ? (
        <Volume2 className="w-4 h-4 text-[#FFF8C4]" aria-hidden="true" />
      ) : (
        <VolumeX className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
      )}
    </button>
  );
};
