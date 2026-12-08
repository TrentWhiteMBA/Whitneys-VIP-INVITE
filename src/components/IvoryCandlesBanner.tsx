import React from 'react';
import { WhitneyFacePortrait } from './WhitneyFacePortrait';

export const IvoryCandlesBanner: React.FC = () => {
  return (
    <div className="relative w-full max-w-[420px] mx-auto flex flex-col items-center">
      {/* Whitney's Face Centered & Zoomed Transparently Above the 36 Candles Banner */}
      <WhitneyFacePortrait className="w-[122px] sm:w-[140px] -mb-1 z-10" />

      {/* Centered Sculpted Warm Ivory Cream 36 Candles Ribbon Banner */}
      <div className="relative w-full max-w-[390px] mx-auto select-none">
        <svg
          viewBox="0 0 420 146"
          fill="none"
          aria-hidden="true"
          className="w-full h-auto drop-shadow-[0_10px_22px_rgba(0,0,0,0.68)]"
        >
          <defs>
            <linearGradient id="ivoryRibbonMain2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E4D7BA" />
              <stop offset="14%" stopColor="#FAF6EC" />
              <stop offset="50%" stopColor="#FFFDF7" />
              <stop offset="86%" stopColor="#FAF6EC" />
              <stop offset="100%" stopColor="#E4D7BA" />
            </linearGradient>
            <linearGradient id="ivoryRibbonTop2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#DFD0AF" />
              <stop offset="18%" stopColor="#FAF6EC" />
              <stop offset="50%" stopColor="#FFFDF8" />
              <stop offset="82%" stopColor="#FAF6EC" />
              <stop offset="100%" stopColor="#DFD0AF" />
            </linearGradient>
            <linearGradient id="ribbonTailGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#CBB993" />
              <stop offset="65%" stopColor="#EAE0C8" />
              <stop offset="100%" stopColor="#B8A377" />
            </linearGradient>
            <linearGradient id="ribbonGoldTrim2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B88614" />
              <stop offset="30%" stopColor="#F5B800" />
              <stop offset="50%" stopColor="#FFF8C4" />
              <stop offset="70%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#9C6F10" />
            </linearGradient>
          </defs>

          {/* Left & Right Folded Ribbon Tails */}
          <path
            d="M44 52 L6 46 L20 68 L4 88 L50 84 Z"
            fill="url(#ribbonTailGrad2)"
            stroke="url(#ribbonGoldTrim2)"
            strokeWidth="1.5"
          />
          <path
            d="M376 52 L414 46 L400 68 L416 88 L370 84 Z"
            fill="url(#ribbonTailGrad2)"
            stroke="url(#ribbonGoldTrim2)"
            strokeWidth="1.5"
          />

          {/* Top Arched Ivory Band ("36 CANDLES") */}
          <path
            d="M42 24 Q210 -4 378 24 L386 68 Q210 42 34 68 Z"
            fill="url(#ivoryRibbonTop2)"
            stroke="url(#ribbonGoldTrim2)"
            strokeWidth="2.1"
          />

          {/* Lower Curved Ivory Script Band */}
          <path
            d="M24 68 Q210 42 396 68 L384 134 Q210 112 36 134 Z"
            fill="url(#ivoryRibbonMain2)"
            stroke="url(#ribbonGoldTrim2)"
            strokeWidth="2.3"
          />
        </svg>

        {/* Live 3D Metallic Gold & Dark Emerald Typography */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-1 px-4 pointer-events-none">
          <h1 className="gold-3d-heading font-display font-extrabold tracking-[0.08em] text-[1.45rem] sm:text-[1.82rem] leading-none text-center uppercase">
            36 CANDLES
          </h1>
          <p className="font-script text-[#0D2B22] text-[1.28rem] sm:text-[1.56rem] leading-[1.05] text-center mt-1.5 drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]">
            Whitney’s Golden Apple
            <br />
            Birthday Dinner
          </p>
        </div>
      </div>
    </div>
  );
};
