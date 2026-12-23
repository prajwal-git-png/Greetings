import { useEffect, useRef } from 'react';
import type { CustomParticleId, FestivalType, OccasionId, ThemeVariant } from '../types';

interface ThemeBackdropProps {
  occasion: OccasionId;
  variant: ThemeVariant;
  festivalType?: FestivalType;
  customParticle?: CustomParticleId;
  paused?: boolean;
  subtle?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  rot: number;
  vrot: number;
  hue: string;
}

export function ThemeBackdrop({
  occasion,
  variant,
  festivalType = 'christmas',
  customParticle = 'gold_dust',
  paused = false,
  subtle = false,
}: ThemeBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const lowPower = (navigator.hardwareConcurrency || 4) <= 4;
    const baseCount = subtle ? 8 : lowPower ? 10 : 14;

    const kind =
      occasion === 'custom'
        ? customParticle
        : occasion === 'festival'
          ? festivalType === 'christmas'
            ? 'snow'
            : festivalType === 'new_year'
              ? 'sparks'
              : festivalType === 'diwali'
                ? 'diyas'
                : 'lanterns'
          : occasion === 'love'
            ? 'petals'
            : occasion === 'friendship'
              ? 'fireflies'
              : occasion === 'memorial'
                ? 'quiet_stars'
                : occasion === 'birthday'
                  ? 'balloons'
                  : occasion === 'new_baby'
                    ? 'stars'
                    : occasion === 'graduation'
                      ? 'rays'
                      : occasion === 'get_well'
                        ? 'leaves'
                        : 'gold_dust';

    const count =
      kind === 'quiet_stars'
        ? Math.min(18, baseCount)
        : kind === 'balloons'
          ? Math.min(10, baseCount)
          : kind === 'diyas' || kind === 'lanterns'
            ? Math.min(12, baseCount)
            : baseCount;

    const getDim = () => ({
      w: canvas.getBoundingClientRect().width || 390,
      h: canvas.getBoundingClientRect().height || 800,
    });

    const dim = getDim();
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * dim.w,
      y: Math.random() * dim.h,
      vx:
        kind === 'petals' || kind === 'leaves'
          ? (Math.random() - 0.5) * 0.45
          : kind === 'fireflies'
            ? (Math.random() - 0.5) * 0.35
            : kind === 'snow'
              ? (Math.random() - 0.5) * 0.3
              : (Math.random() - 0.5) * 0.18,
      vy:
        kind === 'petals' || kind === 'leaves' || kind === 'snow'
          ? 0.25 + Math.random() * 0.5
          : kind === 'balloons' || kind === 'lanterns' || kind === 'rays'
            ? -(0.2 + Math.random() * 0.45)
            : kind === 'quiet_stars'
              ? 0
              : (Math.random() - 0.5) * 0.25,
      size:
        kind === 'balloons'
          ? 16 + Math.random() * 14
          : kind === 'petals' || kind === 'leaves'
            ? 5 + Math.random() * 7
            : kind === 'lanterns'
              ? 7 + Math.random() * 6
              : kind === 'quiet_stars'
                ? 1 + Math.random() * 1.6
                : 1.5 + Math.random() * 2.8,
      alpha: 0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2 + i * 0.3,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.015,
      hue: i % 2 === 0 ? variant.accentHex : variant.accentSoftHex,
    }));

    let raf = 0;
    let time = 0;

    const drawFrame = () => {
      const { w, h } = getDim();
      ctx.clearRect(0, 0, w, h);

      if (!paused && !prefersReduced) {
        time += 0.016;
      }

      // Soft ambient light rays for Graduation / Get well
      if (kind === 'rays') {
        ctx.save();
        ctx.globalAlpha = subtle ? 0.05 : 0.09;
        for (let i = 0; i < 3; i += 1) {
          const grad = ctx.createLinearGradient(w * (0.2 + i * 0.3), 0, w * (0.05 + i * 0.35), h * 0.85);
          grad.addColorStop(0, variant.accentHex);
          grad.addColorStop(1, 'transparent');
          ctx.fillStyle = grad;
          ctx.beginPath();
          const xBase = w * (0.12 + i * 0.32) + Math.sin(time * 0.3 + i) * 14;
          ctx.moveTo(xBase, 0);
          ctx.lineTo(xBase + 68, 0);
          ctx.lineTo(xBase + 150, h);
          ctx.lineTo(xBase + 25, h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      particles.forEach((p, idx) => {
        if (!paused && !prefersReduced) {
          p.x += p.vx + (kind === 'petals' || kind === 'snow' ? Math.sin(time + p.phase) * 0.28 : 0);
          p.y += p.vy;
          p.rot += p.vrot;

          if (p.y > h + 30) {
            p.y = -24;
            p.x = Math.random() * w;
          }
          if (p.y < -40) {
            p.y = h + 30;
            p.x = Math.random() * w;
          }
          if (p.x < -30) p.x = w + 25;
          if (p.x > w + 30) p.x = -25;
        }

        const twinkle =
          kind === 'quiet_stars'
            ? 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(time * 0.9 + p.phase))
            : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 1.8 + p.phase));

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0.08, p.alpha * twinkle * (subtle ? 0.65 : 1));

        if (kind === 'petals' || kind === 'leaves') {
          ctx.fillStyle = p.hue;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.25, p.size * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'balloons') {
          ctx.rotate(-p.rot);
          const sway = Math.sin(time * 1.1 + p.phase) * 0.08;
          ctx.rotate(sway);
          ctx.fillStyle = idx % 2 === 0 ? variant.accentSoftHex : variant.accentHex;
          ctx.globalAlpha *= 0.32;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.72, p.size, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = variant.accentHex;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(0, p.size);
          ctx.quadraticCurveTo(4, p.size + 14, -2, p.size + 28);
          ctx.stroke();
        } else if (kind === 'lanterns') {
          ctx.rotate(-p.rot);
          const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, p.size * 2.2);
          grad.addColorStop(0, '#fff3cf');
          grad.addColorStop(0.35, variant.accentHex);
          grad.addColorStop(1, 'transparent');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = variant.accentHex;
          ctx.fillRect(-p.size * 0.55, -p.size * 0.7, p.size * 1.1, p.size * 1.4);
        } else if (kind === 'diyas') {
          ctx.rotate(-p.rot);
          const g = ctx.createRadialGradient(0, 0, 1, 0, 0, p.size * 3.8);
          g.addColorStop(0, '#fff6d6');
          g.addColorStop(0.4, variant.accentHex);
          g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 3.8, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'fireflies' || kind === 'sparks') {
          const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, p.size * 4.2);
          g.addColorStop(0, '#fffbe8');
          g.addColorStop(0.35, p.hue);
          g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 4.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'snow') {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.75, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // gold_dust, stars, quiet_stars
          ctx.fillStyle = kind === 'quiet_stars' ? variant.accentSoftHex : p.hue;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      if (!prefersReduced) {
        raf = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      ro.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [occasion, variant.accentHex, variant.accentSoftHex, festivalType, customParticle, paused, subtle]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden transition-all duration-700"
      style={{ background: variant.backgroundCss }}
    >
      {/* Subtle architectural vignette for high text legibility */}
      <div
        className="absolute inset-0"
        style={{
          background: variant.isLightSurface
            ? 'radial-gradient(circle at 50% 45%, transparent 28%, rgba(40,30,24,0.1) 100%)'
            : 'radial-gradient(circle at 50% 45%, transparent 20%, rgba(0,0,0,0.42) 100%)',
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
