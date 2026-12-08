import React, { useEffect, useState } from 'react';

interface WhitneyFacePortraitProps {
  className?: string;
}

const FACE_CROP_SRC = '/whitney-face-crop.png';
let cachedCutoutDataUrl: string | null = null;
let cutoutPromise: Promise<string | null> | null = null;

function buildTransparentPortrait(): Promise<string | null> {
  if (cachedCutoutDataUrl) {
    return Promise.resolve(cachedCutoutDataUrl);
  }
  if (cutoutPromise) {
    return cutoutPromise;
  }

  cutoutPromise = new Promise((resolve) => {
    const img = new Image();
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;

      try {
        const w = img.naturalWidth || 440;
        const h = img.naturalHeight || 490;
        const outW = 380;
        const outH = Math.round(outW * (h / w));

        const canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(null);
          return;
        }

        ctx.clearRect(0, 0, outW, outH);
        ctx.drawImage(img, 0, 0, outW, outH);

        const frame = ctx.getImageData(0, 0, outW, outH);
        const data = frame.data;
        const cx = outW * 0.5;
        const cy = outH * 0.49;
        const rx = outW * 0.46;
        const ry = outH * 0.46;

        for (let y = 0; y < outH; y++) {
          for (let x = 0; x < outW; x++) {
            const idx = (y * outW + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];

            const dx = (x - cx) / rx;
            const dy = (y - cy) / ry;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist >= 0.98) {
              data[idx + 3] = 0;
              continue;
            }

            if (dist < 0.56) {
              continue;
            }

            const maxC = Math.max(r, g, b);
            const minC = Math.min(r, g, b);
            const sat = maxC - minC;
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;

            const isDoorGray =
              lum > 44 &&
              lum < 130 &&
              sat < 24 &&
              Math.abs(r - b) < 16 &&
              Math.abs(r - g) < 14;

            let alphaFactor = 1;
            if (isDoorGray && dist >= 0.56) {
              const bgStrength = Math.min(1, (dist - 0.56) / 0.12);
              alphaFactor *= 1 - bgStrength;
            }

            if (y > outH * 0.82 && lum > 155 && sat < 22) {
              const collarFade = Math.min(1, (y - outH * 0.82) / (outH * 0.12));
              alphaFactor *= 1 - collarFade;
            }

            if (dist > 0.78) {
              const edgeFade = Math.max(0, 1 - (dist - 0.78) / 0.2);
              alphaFactor *= edgeFade * edgeFade;
            }

            data[idx + 3] = Math.round(data[idx + 3] * Math.max(0, Math.min(1, alphaFactor)));
          }
        }

        ctx.putImageData(frame, 0, 0);
        cachedCutoutDataUrl = canvas.toDataURL('image/png');
        resolve(cachedCutoutDataUrl);
      } catch {
        resolve(null);
      }
    };

    img.onload = finish;
    img.onerror = () => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    };
    img.src = FACE_CROP_SRC;

    if (img.complete && img.naturalWidth > 0) {
      finish();
    }
  });

  return cutoutPromise;
}

export const WhitneyFacePortrait: React.FC<WhitneyFacePortraitProps> = ({
  className = '',
}) => {
  const [cutoutUrl, setCutoutUrl] = useState<string | null>(() => cachedCutoutDataUrl);

  useEffect(() => {
    if (cachedCutoutDataUrl) {
      setCutoutUrl(cachedCutoutDataUrl);
      return;
    }

    let mounted = true;
    void buildTransparentPortrait().then((url) => {
      if (mounted && url) {
        setCutoutUrl(url);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  const isTransparentCutout = Boolean(cutoutUrl);

  return (
    <div
      className={`relative mx-auto shrink-0 select-none pointer-events-none ${className}`}
      aria-label="Whitney White portrait"
    >
      <img
        src={cutoutUrl ?? FACE_CROP_SRC}
        alt="Whitney White"
        className="w-full h-auto block drop-shadow-[0_8px_22px_rgba(0,0,0,0.45)]"
        style={
          isTransparentCutout
            ? undefined
            : {
                maskImage:
                  'radial-gradient(ellipse 46% 48% at 50% 49%, black 56%, transparent 96%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 46% 48% at 50% 49%, black 56%, transparent 96%)',
              }
        }
      />
    </div>
  );
};
