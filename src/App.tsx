import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, Heart, Sparkles } from 'lucide-react';
import { AmbientStageEffects } from './components/AmbientStageEffects';
import { AnimatedAppleStage } from './components/AnimatedAppleStage';
import { AppleTransitionOverlay } from './components/AppleTransitionOverlay';
import { IvoryCandlesBanner } from './components/IvoryCandlesBanner';
import { VipActionBar } from './components/VipActionBar';
import { WhitneyFacePortrait } from './components/WhitneyFacePortrait';
import { useFeverSoundtrack } from './components/YouTubeSoundtrack';

type ScreenId = 'invite' | 'details' | 'note';

const SCREEN_TRANSITION_LABELS: Record<ScreenId, string> = {
  invite: '36 Candles',
  details: 'Evening & Venue',
  note: 'A Note for Whitney',
};

export default function App() {
  const [hasEntered, setHasEntered] = useState(false);
  const [activeScreen, setActiveScreen] = useState<ScreenId>('invite');
  const [transitionVisible, setTransitionVisible] = useState(true);
  const [transitionPhase, setTransitionPhase] = useState<'in' | 'hold' | 'out'>('hold');
  const [transitionLabel, setTransitionLabel] = useState<string>('36 Candles');

  const timersRef = useRef<number[]>([]);
  const soundtrack = useFeverSoundtrack();

  const clearTransitionTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return clearTransitionTimers;
  }, [clearTransitionTimers]);

  // Clicking the Apple video entry screen unlocks audio & slowly transitions into the app (~4.5s)
  const handleEnterFromApple = useCallback(() => {
    if (hasEntered) return;
    setHasEntered(true);
    soundtrack.startWithSound();

    clearTransitionTimers();
    setTransitionLabel('Whitney’s 36th Golden Apple');
    setTransitionPhase('hold');
    setTransitionVisible(true);

    const tOut = window.setTimeout(() => {
      setTransitionPhase('out');
    }, 3200);

    const tDone = window.setTimeout(() => {
      setTransitionVisible(false);
    }, 4500);

    timersRef.current.push(tOut, tDone);
  }, [hasEntered, soundtrack, clearTransitionTimers]);

  // Slow ~4.8s Apple video transition whenever switching to another screen
  const handleNavigate = useCallback(
    (nextScreen: ScreenId) => {
      if (nextScreen === activeScreen) return;
      clearTransitionTimers();

      setTransitionLabel(SCREEN_TRANSITION_LABELS[nextScreen]);
      setTransitionPhase('out');
      setTransitionVisible(true);

      // Next frame: trigger smooth CSS fade-in from opacity-0 -> opacity-100
      const rafId = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setTransitionPhase('in');
        });
      });

      // Hold animated Apple video, swap underlying screen cleanly mid-transition, then slow fade-out
      const tHold = window.setTimeout(() => {
        setTransitionPhase('hold');
      }, 1100);

      const tSwap = window.setTimeout(() => {
        setActiveScreen(nextScreen);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }, 1700);

      const tOut = window.setTimeout(() => {
        setTransitionPhase('out');
      }, 3700);

      const tDone = window.setTimeout(() => {
        setTransitionVisible(false);
        window.cancelAnimationFrame(rafId);
      }, 4900);

      timersRef.current.push(tHold, tSwap, tOut, tDone);
    },
    [activeScreen, clearTransitionTimers]
  );

  return (
    <div className="relative min-h-screen w-full luxury-night-bg live-sheen-active text-[#FAF6EC] flex flex-col items-center justify-between px-3.5 pt-7 pb-24 sm:px-6 sm:pt-10 sm:pb-24 overflow-x-hidden">
      {/* Floating Gold Dust Everywhere */}
      <AmbientStageEffects />

      {/* First Screen Entry Apple Gate + Slow ~4.8s Animated Golden Apple Transition Curtain */}
      <AppleTransitionOverlay
        visible={transitionVisible}
        phase={transitionPhase}
        label={transitionLabel}
        isEntryGate={!hasEntered}
        onEnterClick={handleEnterFromApple}
      />

      {/* Ambient Radial Golden Candlelight Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 26%, rgba(245, 184, 0, 0.14) 0%, rgba(13, 43, 34, 0.25) 42%, transparent 74%)',
        }}
      />

      {/* Main Content Stage */}
      <main className="relative z-20 w-full max-w-[460px] mx-auto flex-1 flex flex-col items-center justify-center gap-4">
        {activeScreen === 'invite' && (
          <section
            aria-label="36 Candles Celebration Invite"
            className="w-full flex flex-col items-center gap-4"
          >
            {/* Animated Golden Apple + Small Circular Music Player Icon Staged Right Above Apple's Border */}
            <AnimatedAppleStage
              isPlaying={soundtrack.isPlaying}
              isMuted={soundtrack.isMuted}
              onToggleMusic={soundtrack.togglePlayMute}
              mountVideo={hasEntered}
              active={hasEntered && (!transitionVisible || transitionPhase === 'out')}
            />

            {/* Centered 36 Candles Banner + Whitney's Centered Zoomed Transparent Face */}
            <IvoryCandlesBanner />

            {/* Celebration Milestone Copy */}
            <div className="w-full text-center space-y-2.5 px-2">
              <p className="font-luxury-serif font-medium text-[16px] sm:text-[18px] leading-[1.48] text-[#FAF6EC] max-w-[36ch] mx-auto text-balance">
                In Celebration of Whitney White’s 36th Birthday &amp; 12 Years Teaching Milestone
              </p>

              <div
                aria-hidden="true"
                className="flex items-center justify-center gap-3 py-0.5"
              >
                <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#D4AF37]/75" />
                <span className="w-1.5 h-1.5 rotate-45 bg-[#FFF8C4]" />
                <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#D4AF37]/75" />
              </div>

              <p className="gold-sheen-heading font-display font-bold text-xs sm:text-[13px] tracking-[0.16em] uppercase text-balance">
                SATURDAY, FEBRUARY 6, 2027 • 6:30 PM • IDA CLAIRE
              </p>
            </div>
          </section>
        )}

        {activeScreen === 'details' && (
          <section
            aria-label="Evening Details, Countdown, and Directions"
            className="w-full flex flex-col items-center gap-4"
          >
            {/* Compact Animated Golden Apple + Small Circle Music Icon Above Border */}
            <AnimatedAppleStage
              isPlaying={soundtrack.isPlaying}
              isMuted={soundtrack.isMuted}
              onToggleMusic={soundtrack.togglePlayMute}
              compact
              mountVideo={hasEntered}
              active={hasEntered && (!transitionVisible || transitionPhase === 'out')}
            />

            {/* Venue & Dress Code Card */}
            <div className="w-full rounded-xl border border-[#D4AF37]/60 bg-gradient-to-b from-[#0D2B22]/90 via-[#091C16]/95 to-[#060908]/98 px-5 py-5 text-center space-y-3 shadow-[0_14px_40px_rgba(0,0,0,0.72)]">
              <p className="gold-sheen-heading font-display font-bold text-xs tracking-[0.18em] uppercase">
                A CELEBRATION DINNER
              </p>
              <h2 className="font-display font-bold text-xl sm:text-2xl tracking-[0.12em] uppercase gold-chrome-text">
                IDA CLAIRE
              </h2>
              <p className="font-luxury-serif text-[15px] sm:text-base text-[#FAF6EC]/90">
                7300 Jones Maltsberger Rd, San Antonio, TX
              </p>
              <p className="font-display text-xs tracking-[0.14em] uppercase text-[#FFF8C4]/90">
                Saturday, February 6, 2027 • 6:30 PM
              </p>
              <div className="pt-1 flex justify-center">
                <span className="inline-block rounded-full border border-[#D4AF37]/65 bg-[#060908]/55 px-4 py-1.5 font-display text-[10.5px] sm:text-[11px] tracking-[0.1em] uppercase text-[#FFF8C4]">
                  DRESS CODE: VINTAGE SOUTHERN PREP &amp; FACULTY CHIC (ACCENTED IN YELLOW!)
                </span>
              </div>
            </div>

            {/* Countdown, Add to Calendar, and Directions */}
            <VipActionBar hideNote />
          </section>
        )}

        {activeScreen === 'note' && (
          <section
            aria-label="Personal Note for Whitney"
            className="w-full flex flex-col items-center gap-4"
          >
            <AnimatedAppleStage
              isPlaying={soundtrack.isPlaying}
              isMuted={soundtrack.isMuted}
              onToggleMusic={soundtrack.togglePlayMute}
              compact
              mountVideo={hasEntered}
              active={hasEntered && (!transitionVisible || transitionPhase === 'out')}
            />

            <div className="w-full rounded-xl border border-[#D4AF37]/60 bg-gradient-to-b from-[#0D2B22]/90 via-[#091C16]/95 to-[#060908]/98 px-5 py-6 text-center space-y-4 shadow-[0_14px_40px_rgba(0,0,0,0.72)]">
              <div className="flex flex-col items-center gap-2.5">
                <WhitneyFacePortrait className="w-36 sm:w-40" />
                <p className="font-display text-xs tracking-[0.2em] uppercase text-[#D4AF37]">
                  For Whitney White
                </p>
              </div>

              <blockquote className="font-luxury-serif italic text-[17px] sm:text-[19px] leading-[1.6] text-[#FAF6EC]/95 max-w-[36ch] mx-auto">
                “Hey love, I wanted to plan something special for your 36th birthday and your 12
                years teaching milestone. Join me at Ida Claire on February 6 at 6:30 PM—everyone
                is dressing in Vintage Southern Prep &amp; Faculty Chic with a pop of yellow. Tap
                the invite and turn the sound up!”
              </blockquote>

              <div className="pt-2 border-t border-[#D4AF37]/25 flex items-center justify-center gap-3 text-xs font-display tracking-[0.14em] uppercase text-[#FFF8C4]/85">
                <span>36th Birthday</span>
                <span aria-hidden="true">·</span>
                <span>12 Years Teaching</span>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Compact Bottom Thumb-Zone Navigation Bar */}
      <nav
        aria-label="Invitation Sections"
        className="fixed bottom-0 left-0 right-0 z-40 bg-[#060908]/90 backdrop-blur-md border-t border-[#D4AF37]/35"
      >
        <div className="max-w-[460px] mx-auto grid grid-cols-3 h-16 px-2">
          {(
            [
              { id: 'invite', label: 'Invite', Icon: Sparkles },
              { id: 'details', label: 'Details', Icon: CalendarDays },
              { id: 'note', label: 'Love Note', Icon: Heart },
            ] as const
          ).map(({ id, label, Icon }) => {
            const isCurrent = activeScreen === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNavigate(id)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-1 text-[11px] font-display tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF8C4] ${
                  isCurrent
                    ? 'text-[#FFF8C4]'
                    : 'text-[#FAF6EC]/55 hover:text-[#FAF6EC]/90'
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] ${
                    isCurrent ? 'text-[#F5B800]' : 'text-[#D4AF37]/60'
                  }`}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
