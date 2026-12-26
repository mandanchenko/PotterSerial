import React, { useEffect, useRef, useState } from 'react';
import { CATALOG_CATEGORIES } from '../data/defaults.ts';
import { localizeCategory } from '../data/translations.ts';
import type { Language } from '../data/translations.ts';
import type { HeroMediaMode } from '../types.ts';

interface HeroBrandShowcaseProps {
  mode: HeroMediaMode;
  imageUrl: string;
  videoUrl: string;
  wordmarkPart1: string;
  wordmarkPart2: string;
  wordmarkPart3: string;
  tagline: string;
  lang: Language;
  isDark: boolean;
  onSelectCategory: (category: string) => void;
}

export const HeroBrandShowcase: React.FC<HeroBrandShowcaseProps> = ({
  mode,
  imageUrl,
  videoUrl,
  wordmarkPart1,
  wordmarkPart2,
  wordmarkPart3,
  tagline,
  lang,
  isDark,
  onSelectCategory,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoverBoostRef = useRef(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [mediaError, setMediaError] = useState(false);

  useEffect(() => {
    setMediaError(false);
  }, [mode, imageUrl, videoUrl]);

  useEffect(() => {
    if (mode !== 'showcase') return;
    const canvas = canvasRef.current;
    const host = containerRef.current;
    if (!canvas || !host) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTime = performance.now();
    let phase = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const drawAstrolabeFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const speedMult = 1 + hoverBoostRef.current * 1.45;
      if (!prefersReducedMotion) {
        phase += dt * 0.42 * speedMult;
      }

      // Strictly clearRect only — pure transparency so ambient blueprints show through
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const radius = Math.min(width, height) * 0.44;

      const primaryStroke = isDark ? 'rgba(34, 211, 238, 0.78)' : 'rgba(37, 99, 235, 0.78)';
      const secondaryStroke = isDark ? 'rgba(96, 165, 250, 0.65)' : 'rgba(15, 23, 42, 0.58)';
      const accentFill = isDark ? 'rgba(34, 211, 238, 0.92)' : 'rgba(37, 99, 235, 0.92)';
      const crestStroke = isDark ? 'rgba(226, 232, 240, 0.85)' : 'rgba(15, 23, 42, 0.82)';

      // 1. Outer Azimuth Time-Turner Ring (clockwise)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(phase * 0.65);

      ctx.strokeStyle = primaryStroke;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = secondaryStroke;
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.91, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 36 engraved degree graduations
      for (let i = 0; i < 36; i++) {
        const angle = (i * Math.PI * 2) / 36;
        const innerR = i % 3 === 0 ? radius * 0.85 : radius * 0.91;
        const outerR = radius;
        ctx.strokeStyle = i % 9 === 0 ? accentFill : secondaryStroke;
        ctx.lineWidth = i % 9 === 0 ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * innerR, Math.sin(angle) * innerR);
        ctx.lineTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR);
        ctx.stroke();
      }

      // 4 cardinal celestial pivot nodes
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        const nx = Math.cos(angle) * radius;
        const ny = Math.sin(angle) * radius;
        ctx.fillStyle = accentFill;
        ctx.beginPath();
        ctx.arc(nx, ny, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 2. Middle Counter-Rotating Gimbal Ring with Caliper Arcs
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-phase * 1.05);

      ctx.strokeStyle = secondaryStroke;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.74, 0, Math.PI * 2);
      ctx.stroke();

      // 3 synchronized orbital arcs
      ctx.strokeStyle = primaryStroke;
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 3; i++) {
        const start = (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.66, start, start + Math.PI * 0.38);
        ctx.stroke();
      }

      // Orbiting celestial beads
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 + Math.PI * 0.19;
        ctx.fillStyle = accentFill;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * radius * 0.74, Math.sin(a) * radius * 0.74, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 3. True Transparent Center Aperture Cutout (destination-out)
      // Guarantees background CAD blueprints remain crisply unobstructed through the core
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4. Inner Geometric Hallows Emblem (Triangle + Inscribed Circle + Wand Axis)
      ctx.save();
      ctx.translate(cx, cy);
      const triR = radius * 0.5;
      const topY = -triR;
      const baseY = triR * 0.56;
      const halfBase = triR * 0.9;

      ctx.strokeStyle = crestStroke;
      ctx.lineWidth = 1.85;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, topY);
      ctx.lineTo(halfBase, baseY);
      ctx.lineTo(-halfBase, baseY);
      ctx.closePath();
      ctx.stroke();

      // Inscribed Resurrection Circle (slowly pulsing phase-synced dash)
      const circleR = triR * 0.44;
      const circleCy = baseY - circleR;
      ctx.strokeStyle = primaryStroke;
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.arc(0, circleCy, circleR, 0, Math.PI * 2);
      ctx.stroke();

      // Elder Wand central axis
      ctx.strokeStyle = crestStroke;
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.moveTo(0, topY);
      ctx.lineTo(0, baseY);
      ctx.stroke();

      // Center precision jewel cutout
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(0, circleCy, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = accentFill;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, circleCy, 4.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawAstrolabeFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawAstrolabeFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [mode, isDark]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 10, ry: nx * 12 });
  };

  const handlePointerLeave = () => {
    hoverBoostRef.current = 0;
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      ref={containerRef}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') {
          hoverBoostRef.current = 1;
        }
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex flex-col items-center justify-center bg-transparent select-none"
    >
      {mode === 'image' && imageUrl && !mediaError ? (
        <div className="relative w-full max-w-[520px] aspect-[4/3] overflow-hidden rounded-xl">
          <img
            src={imageUrl}
            alt={`${wordmarkPart1}${wordmarkPart2} collector edition showcase`}
            referrerPolicy="no-referrer"
            onError={() => setMediaError(true)}
            className="h-full w-full object-cover"
          />
        </div>
      ) : mode === 'video' && videoUrl && !mediaError ? (
        <div className="relative w-full max-w-[520px] aspect-video overflow-hidden rounded-xl">
          <video
            src={videoUrl}
            autoPlay
            muted
            loop
            playsInline
            onError={() => setMediaError(true)}
            className="h-full w-full object-cover"
          />
        </div>
      ) : (
        <div className="relative w-full max-w-[520px] flex flex-col items-center justify-center">
          {/* Transparent borderless canvas floating over ambient CAD blueprints */}
          <div className="relative w-full h-[205px] sm:h-[300px] lg:h-[350px] [@media(max-height:520px)]:h-[160px] min-h-[145px] flex items-center justify-center">
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="absolute inset-0 h-full w-full bg-transparent"
            />

            {/* 3D parallax metallic wordmark centered over the canvas */}
            <div
              className="relative z-10 text-center transition-transform duration-200 ease-out pointer-events-none px-4"
              style={{
                transform: `perspective(700px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              }}
            >
              <div className="font-display text-3xl sm:text-5xl [@media(max-height:520px)]:text-2xl font-extrabold tracking-tight leading-none drop-shadow-[0_2px_16px_rgba(7,11,20,0.22)]">
                <span className={isDark ? 'chrome-text-sweep' : 'gunmetal-text-sweep'}>
                  {wordmarkPart1}
                </span>
                <span className="cobalt-text-sweep">{wordmarkPart2}</span>
                {wordmarkPart3 ? (
                  <span className={isDark ? 'chrome-text-sweep' : 'gunmetal-text-sweep'}>
                    {wordmarkPart3}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-xs sm:text-sm font-medium tracking-wide text-slate-600 dark:text-slate-300 [@media(max-height:520px)]:hidden">
                {tagline}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Compact interactive specialty quick-jump buttons: horizontal swipe rail on mobile, centered wrap on sm+ */}
      <div className="mt-2.5 sm:mt-3 [@media(max-height:520px)]:mt-2 w-full max-w-[540px] flex flex-nowrap sm:flex-wrap items-center justify-start sm:justify-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar snap-x py-1 [@media(max-height:520px)]:pr-14">
        {CATALOG_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => onSelectCategory(category)}
            className="snap-start whitespace-nowrap shrink-0 min-h-[38px] sm:min-h-[32px] rounded-lg sm:rounded-md px-3 sm:px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-900/[0.06] dark:bg-white/[0.07] hover:bg-[#2563EB] hover:text-white dark:hover:bg-[#22D3EE] dark:hover:text-slate-950 active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:focus-visible:ring-[#22D3EE]"
          >
            {localizeCategory(category, lang)}
          </button>
        ))}
      </div>
    </div>
  );
};
