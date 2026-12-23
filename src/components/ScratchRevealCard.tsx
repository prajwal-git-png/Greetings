import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { triggerHaptic } from '../lib/security';

interface ScratchRevealCardProps {
  imageSrc: string;
  imageAlt: string;
  title?: string;
  caption?: string;
  foilColor?: 'gold' | 'rose' | 'silver' | 'slate';
  isSolemn?: boolean;
  className?: string;
}

const FOIL_PALETTES = {
  gold: ['#b89143', '#f4de9e', '#cfa857', '#8b6826'],
  rose: ['#9e5f68', '#f0cfd3', '#c88790', '#703d46'],
  silver: ['#7e8591', '#eceff4', '#b4bcc8', '#565c66'],
  slate: ['#393f47', '#6c7480', '#484f59', '#252a30'],
};

/**
 * Tactile scratch-to-reveal metallic foil card.
 * Smooth 60fps HTML5 canvas using destination-out erasing, safe for touch drag.
 */
export function ScratchRevealCard({
  imageSrc,
  imageAlt,
  title = 'Scratch to unveil',
  caption,
  foilColor = 'gold',
  isSolemn = false,
  className = '',
}: ScratchRevealCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const strokeCountRef = useRef(0);

  const [revealed, setRevealed] = useState(false);
  const [percent, setPercent] = useState(0);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const w = Math.max(240, Math.floor(rect.width));
    const h = Math.max(300, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    const stops = FOIL_PALETTES[isSolemn ? 'slate' : foilColor];
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, stops[0]);
    grad.addColorStop(0.32, stops[1]);
    grad.addColorStop(0.64, stops[2]);
    grad.addColorStop(1, stops[3]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle brushed foil horizontal texture
    ctx.globalAlpha = 0.14;
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? '#ffffff' : '#000000';
      ctx.fillRect(0, y, w, 1);
    }

    // Fine diagonal sheen flecks
    ctx.globalAlpha = 0.2;
    for (let i = 0; i < 65; i += 1) {
      const fx = Math.random() * w;
      const fy = Math.random() * h;
      ctx.fillStyle = i % 2 === 0 ? '#fffbe8' : stops[3];
      ctx.fillRect(fx, fy, 2 + Math.random() * 6, 1.2);
    }

    // Delicate engraved border & prompt label
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = isSolemn ? '#d5d9e0' : '#261809';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    ctx.globalAlpha = 0.88;
    ctx.fillStyle = isSolemn ? '#eef1f5' : '#241507';
    ctx.textAlign = 'center';
    ctx.font = '500 11px Manrope, sans-serif';
    ctx.fillText(
      isSolemn ? 'BRUSH GENTLY TO UNVEIL' : 'RUB TO SCRATCH OPEN',
      w / 2,
      h / 2 - 12
    );
    ctx.font = "italic 26px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText(title, w / 2, h / 2 + 20);

    strokeCountRef.current = 0;
    setRevealed(false);
    setPercent(0);
  }, [foilColor, isSolemn, title]);

  useEffect(() => {
    paintFoil();
    const ro = new ResizeObserver(() => {
      if (!revealed) paintFoil();
    });
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [paintFoil, revealed]);

  const measureScratched = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const { width, height } = canvas;
    if (width === 0 || height === 0) return;

    const step = 18;
    const data = ctx.getImageData(0, 0, width, height).data;
    let total = 0;
    let cleared = 0;
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        total += 1;
        const idx = (y * width + x) * 4 + 3;
        if (data[idx] < 120) cleared += 1;
      }
    }
    const pct = Math.min(100, Math.round((cleared / Math.max(1, total)) * 100));
    setPercent(pct);
    if (pct >= 46 && !revealed) {
      triggerHaptic(14);
      setRevealed(true);
    }
  };

  const getLocalPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const scratchTo = (pt: { x: number; y: number }) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 44;

    ctx.beginPath();
    if (lastPointRef.current) {
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    } else {
      ctx.moveTo(pt.x, pt.y);
    }
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    lastPointRef.current = pt;
    strokeCountRef.current += 1;
    if (strokeCountRef.current % 8 === 0) {
      measureScratched();
    }
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div
        ref={containerRef}
        className="relative w-full aspect-[3/4] max-w-[360px] mx-auto rounded-[20px] overflow-hidden shadow-[0_22px_60px_rgba(0,0,0,0.44)] border border-[#e6c27a]/35 select-none"
        style={{ touchAction: revealed ? 'auto' : 'none' }}
      >
        {/* Hidden real artwork / memory photograph */}
        <img
          src={imageSrc}
          alt={imageAlt}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700"
          style={{ transform: revealed ? 'scale(1.0)' : 'scale(1.06)' }}
        />

        {caption && revealed && (
          <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/35 to-transparent text-center">
            <p className="text-[13px] text-[#f8f0e2]">{caption}</p>
          </div>
        )}

        {/* Scratchable foil canvas overlay */}
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            if (revealed) return;
            drawingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            const pt = getLocalPoint(e.clientX, e.clientY);
            if (pt) scratchTo(pt);
          }}
          onPointerMove={(e) => {
            if (!drawingRef.current || revealed) return;
            const pt = getLocalPoint(e.clientX, e.clientY);
            if (pt) scratchTo(pt);
          }}
          onPointerUp={() => {
            drawingRef.current = false;
            lastPointRef.current = null;
            if (!revealed) measureScratched();
          }}
          onPointerCancel={() => {
            drawingRef.current = false;
            lastPointRef.current = null;
          }}
          className="absolute inset-0 w-full h-full transition-opacity duration-700 cursor-crosshair"
          style={{
            opacity: revealed ? 0 : 1,
            pointerEvents: revealed ? 'none' : 'auto',
          }}
        />
      </div>

      {/* Minimal controls */}
      <div className="flex items-center justify-center gap-3 text-[12px]">
        {!revealed ? (
          <>
            <span className="text-[#e6c27a]/80 tabular-nums">
              {percent > 0 ? `${percent}% revealed` : 'Drag across foil'}
            </span>
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setRevealed(true);
                setPercent(100);
              }}
              className="min-h-[36px] px-3.5 rounded-full inline-flex items-center gap-1.5 cursor-pointer border border-[#e6c27a]/35 text-[#f6ead0] hover:bg-white/10 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Reveal all
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              paintFoil();
            }}
            className="min-h-[36px] px-4 rounded-full inline-flex items-center gap-1.5 cursor-pointer border border-[#e6c27a]/35 text-[#f6ead0] hover:bg-white/10 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Refoil card
          </button>
        )}
      </div>
    </div>
  );
}
