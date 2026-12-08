import React, { useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Check, MapPin } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

// February 6, 2027 at 6:30 PM CST (San Antonio, TX is UTC-6 in February)
const EVENT_TARGET_MS = new Date('2027-02-06T18:30:00-06:00').getTime();

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function getTimeRemaining(): TimeRemaining {
  const diff = EVENT_TARGET_MS - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, isPast: false };
}

function padTwo(val: number): string {
  return String(val).padStart(2, '0');
}

function downloadIcsFile() {
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//36 Candles//Whitney Golden Apple Birthday Dinner//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:whitney-36-candles-20270206@goldenapple.vip',
    'DTSTAMP:20261207T120000Z',
    'DTSTART:20270207T003000Z',
    'DTEND:20270207T033000Z',
    "SUMMARY:36 Candles: Whitney's Golden Apple Birthday Dinner",
    'LOCATION:Ida Claire, 7300 Jones Maltsberger Rd, San Antonio, TX 78209',
    "DESCRIPTION:In Celebration of Whitney White's 36th Birthday & 12 Years Teaching Milestone. Dress Code: Vintage Southern Prep & Faculty Chic (Accented in Yellow!). Complimentary Valet Awaits.",
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([icsLines.join('\r\n')], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'whitneys-36-candles-dinner.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

interface VipActionBarProps {
  hideNote?: boolean;
}

export const VipActionBar: React.FC<VipActionBarProps> = ({ hideNote = false }) => {
  const [countdown, setCountdown] = useState<TimeRemaining>(() => getTimeRemaining());
  const [calendarSaved, setCalendarSaved] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getTimeRemaining());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const mapsHref = useMemo(() => {
    const isAppleDevice =
      typeof navigator !== 'undefined' &&
      /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isAppleDevice) {
      return 'https://maps.apple.com/?q=Ida+Claire&address=7300+Jones+Maltsberger+Rd,+San+Antonio,+TX';
    }
    return 'https://www.google.com/maps/search/?api=1&query=Ida+Claire+7300+Jones+Maltsberger+Rd+San+Antonio+TX';
  }, []);

  const handleAddToCalendar = () => {
    downloadIcsFile();
    setCalendarSaved(true);
    window.setTimeout(() => setCalendarSaved(false), 2600);
  };

  return (
    <section
      aria-label="VIP Guest of Honor Details and Actions"
      className="w-full rounded-xl border border-[#D4AF37]/55 bg-gradient-to-b from-[#0D2B22]/90 via-[#091C16]/95 to-[#060908]/98 shadow-[0_14px_40px_rgba(0,0,0,0.7)] px-4 py-4 sm:px-6 sm:py-5"
    >
      {/* Personal Note for Whitney */}
      {!hideNote && (
        <div className="text-center pb-3.5 mb-3.5 border-b border-[#D4AF37]/25">
          <p className="font-luxury-serif italic text-[15px] sm:text-[16px] leading-[1.55] text-[#FAF6EC]/95 max-w-[38ch] mx-auto">
            “Hey love, I wanted to plan something special for your 36th birthday and your 12 years
            teaching milestone. Join me at Ida Claire on February 6 at 6:30 PM—everyone is dressing
            in Vintage Southern Prep &amp; Faculty Chic with a pop of yellow. Tap the invite and
            turn the sound up!”
          </p>
        </div>
      )}

      {/* 1. Live Countdown Timer to Feb 6, 2027 at 6:30 PM CST */}
      <div className="text-center pb-3.5 border-b border-[#D4AF37]/25">
        <p className="text-[11px] sm:text-xs font-display tracking-[0.2em] uppercase text-[#D4AF37] mb-2">
          {countdown.isPast
            ? 'The Celebration Has Arrived'
            : 'Countdown to Celebration Dinner'}
        </p>

        <div
          className="grid grid-cols-4 gap-2 max-w-[320px] mx-auto tabular-nums"
          aria-live="off"
        >
          {[
            { value: String(countdown.days), label: 'Days' },
            { value: padTwo(countdown.hours), label: 'Hours' },
            { value: padTwo(countdown.minutes), label: 'Min' },
            { value: padTwo(countdown.seconds), label: 'Sec' },
          ].map((item) => (
            <div
              key={item.label}
              className="py-1.5 px-1 rounded-lg bg-[#060908]/65 border border-[#D4AF37]/30"
            >
              <div className="font-display font-bold text-lg sm:text-xl leading-tight gold-chrome-text">
                {item.value}
              </div>
              <div className="text-[10px] tracking-[0.16em] uppercase text-[#FAF6EC]/75 mt-0.5">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Add to Calendar & 3. Directions to Ida Claire */}
      <div className="pt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleAddToCalendar}
          className="min-h-[44px] px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#D4AF37] via-[#F5B800] to-[#D4AF37] text-[#060908] font-display font-bold text-xs tracking-[0.08em] uppercase shadow-[0_4px_16px_rgba(245,184,0,0.28)] hover:brightness-110 active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF8C4]"
        >
          {calendarSaved ? (
            <>
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Calendar Saved</span>
            </>
          ) : (
            <>
              <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Add to Calendar</span>
            </>
          )}
        </button>

        <a
          href={mapsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#0D2B22]/90 border border-[#D4AF37]/70 text-[#FFF8C4] font-display font-semibold text-xs tracking-[0.08em] uppercase hover:bg-[#143D30] hover:border-[#FFF8C4] active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF8C4]"
        >
          <MapPin className="w-4 h-4 shrink-0 text-[#F5B800]" aria-hidden="true" />
          <span>Directions to Ida Claire</span>
        </a>
      </div>

      {/* Save to Home Screen (PWA Install / iOS Home Screen Shortcut) */}
      <div className="pt-2.5">
        <PWAInstallButton />
      </div>

      {/* Complimentary Valet Note */}
      <p className="text-center text-xs sm:text-[13px] italic text-[#FAF6EC]/85 mt-2.5 tracking-wide">
        Complimentary Valet Awaits.
      </p>
    </section>
  );
};
