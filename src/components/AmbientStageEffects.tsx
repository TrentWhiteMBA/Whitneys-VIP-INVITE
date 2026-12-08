import React, { useEffect, useRef } from 'react';

interface GoldDustMote {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  phase: number;
  twinkleSpeed: number;
  hue: string;
}

export const AmbientStageEffects: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const goldPalette = ['#FFF8C4', '#F5B800', '#D4AF37', '#FFE98A', '#FFFDF0'];
    const particleCount = width < 640 ? 95 : 150;

    const motes: GoldDustMote[] = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.65 + Math.random() * 1.9,
      speedY: 0.18 + Math.random() * 0.44,
      speedX: (Math.random() - 0.5) * 0.24,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.018 + Math.random() * 0.036,
      hue: goldPalette[Math.floor(Math.random() * goldPalette.length)],
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        m.y -= m.speedY;
        m.x += m.speedX + Math.sin(m.phase * 0.55) * 0.14;
        m.phase += m.twinkleSpeed;

        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;

        const alpha = 0.22 + 0.78 * (0.5 + 0.5 * Math.sin(m.phase));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = m.hue;
        ctx.shadowColor = '#F5B800';
        ctx.shadowBlur = m.radius > 1.4 ? 10 : 5;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-[55]"
    >
      {/* Floating Gold Dust Everywhere */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
