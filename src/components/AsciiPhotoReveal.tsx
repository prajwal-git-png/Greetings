import { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, Terminal } from 'lucide-react';
import { triggerHaptic } from '../lib/security';

interface AsciiPhotoRevealProps {
  imageSrc: string;
  imageAlt: string;
  accentHex?: string;
  label?: string;
  className?: string;
}

const ASCII_RAMP = ' .:-=+*#%@';

interface AsciiCell {
  ch: string;
  color: string;
}

/**
 * Interactive Colorful ASCII Art Hover/Touch Game.
 * Renders a vibrant color-sampled ASCII matrix on a single 60fps <canvas>.
 * Hovering or dragging reveals the crisp original photo inside a soft glowing spotlight.
 */
export function AsciiPhotoReveal({
  imageSrc,
  imageAlt,
  accentHex = '#e6c27a',
  label = 'Hover or drag to decode the portrait',
  className = '',
}: AsciiPhotoRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const gridRef = useRef<{ cols: number; rows: number; cells: AsciiCell[] } | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -999,
    y: -999,
    active: false,
  });

  const [mode, setMode] = useState<'ascii' | 'split' | 'photo'>('ascii');
  const [ready, setReady] = useState(false);

  const buildAsciiGrid = useCallback(() => {
    const img = imgRef.current;
    const container = containerRef.current;
    if (!img || !container || !img.naturalWidth) return;

    const rect = container.getBoundingClientRect();
    const w = Math.max(260, Math.floor(rect.width));
    const h = Math.max(280, Math.floor(rect.height));

    // Balanced density for crisp colorful art AND silky 60fps canvas speed
    const cols = w < 380 ? 48 : 66;
    const rows = Math.max(28, Math.round((cols * (h / w)) * 0.56));

    const sampler = document.createElement('canvas');
    sampler.width = cols;
    sampler.height = rows;
    const sctx = sampler.getContext('2d', { willReadFrequently: true });
    if (!sctx) return;

    // Cover-crop image into sampler
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = w / h;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    if (imgRatio > boxRatio) {
      sw = img.naturalHeight * boxRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / boxRatio;
      sy = (img.naturalHeight - sh) / 2;
    }

    sctx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
    const data = sctx.getImageData(0, 0, cols, rows).data;

    const cells: AsciiCell[] = [];
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const i = (y * cols + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const boosted = Math.min(1, Math.pow(lum, 0.85) * 1.15);
        const charIdx = Math.min(
          ASCII_RAMP.length - 1,
          Math.floor(boosted * ASCII_RAMP.length)
        );
        // Slightly lift saturation/brightness for lush glowing terminal aesthetic
        const lr = Math.min(255, Math.round(r * 1.18 + 18));
        const lg = Math.min(255, Math.round(g * 1.18 + 14));
        const lb = Math.min(255, Math.round(b * 1.18 + 14));
        cells.push({
          ch: ASCII_RAMP[charIdx],
          color: `rgb(${lr},${lg},${lb})`,
        });
      }
    }

    gridRef.current = { cols, rows, cells };
    setReady(true);
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const img = imgRef.current;
    const grid = gridRef.current;
    if (!canvas || !container || !img || !grid) return;

    const rect = container.getBoundingClientRect();
    const w = Math.max(260, Math.floor(rect.width));
    const h = Math.max(280, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Paint rich dark obsidian canvas behind ASCII
    ctx.fillStyle = '#09090d';
    ctx.fillRect(0, 0, w, h);

    // Helper: draw cover-cropped original photo
    const drawCoverPhoto = () => {
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = w / h;
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;
      if (imgRatio > boxRatio) {
        sw = img.naturalHeight * boxRatio;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / boxRatio;
        sy = (img.naturalHeight - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    };

    if (mode === 'photo') {
      drawCoverPhoto();
      return;
    }

    // Draw colorful ASCII characters
    const cellW = w / grid.cols;
    const cellH = h / grid.rows;
    ctx.font = `700 ${Math.max(8, Math.round(cellH * 0.92))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let y = 0; y < grid.rows; y += 1) {
      const py = (y + 0.5) * cellH;
      for (let x = 0; x < grid.cols; x += 1) {
        const cell = grid.cells[y * grid.cols + x];
        if (cell.ch === ' ') continue;
        ctx.fillStyle = cell.color;
        ctx.fillText(cell.ch, (x + 0.5) * cellW, py);
      }
    }

    // Split mode: clean vertical slice showing photo on right half
    if (mode === 'split') {
      const splitX = pointerRef.current.active
        ? Math.max(0, Math.min(w, pointerRef.current.x))
        : w * 0.5;
      ctx.save();
      ctx.beginPath();
      ctx.rect(splitX, 0, w - splitX, h);
      ctx.clip();
      drawCoverPhoto();
      ctx.restore();

      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(splitX, 0);
      ctx.lineTo(splitX, h);
      ctx.stroke();
      return;
    }

    // Hover/drag circular spotlight reveal in ASCII mode
    if (pointerRef.current.active) {
      const { x, y } = pointerRef.current;
      const radius = w < 380 ? 78 : 108;

      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.clip();
      drawCoverPhoto();
      ctx.restore();

      // Delicate glowing ring around cursor spotlight
      ctx.save();
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }, [accentHex, mode]);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      imgRef.current = img;
      buildAsciiGrid();
      draw();
    };
    img.src = imageSrc;
  }, [imageSrc, buildAsciiGrid, draw]);

  useEffect(() => {
    if (!ready) return;
    draw();
  }, [ready, mode, draw]);

  useEffect(() => {
    const ro = new ResizeObserver(() => {
      buildAsciiGrid();
      draw();
    });
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [buildAsciiGrid, draw]);

  const updatePointer = (clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    pointerRef.current = {
      x: clientX - rect.left,
      y: clientY - rect.top,
      active: true,
    };
    draw();
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div
        ref={containerRef}
        className="relative w-full aspect-[3/4] max-w-[380px] mx-auto rounded-[20px] overflow-hidden shadow-[0_24px_65px_rgba(0,0,0,0.48)] border border-[#e6c27a]/35 bg-[#09090d] select-none"
        style={{ touchAction: mode === 'photo' ? 'auto' : 'none' }}
        onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
        onPointerDown={(e) => {
          triggerHaptic(6);
          updatePointer(e.clientX, e.clientY);
        }}
        onPointerLeave={() => {
          if (mode === 'ascii') {
            pointerRef.current.active = false;
            draw();
          }
        }}
      >
        <canvas
          ref={canvasRef}
          aria-label={imageAlt}
          className="w-full h-full block cursor-crosshair"
        />

        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center text-[12px] tracking-[0.2em] uppercase text-[#e6c27a]/70">
            Rendering glyphs…
          </div>
        )}
      </div>

      {/* Mode switcher */}
      <div className="flex flex-col items-center gap-2">
        <div
          className="inline-flex items-center p-1 rounded-full border"
          style={{
            background: 'rgba(12,12,16,0.9)',
            borderColor: `${accentHex}44`,
          }}
        >
          {(
            [
              { id: 'ascii', text: 'ASCII Hover' },
              { id: 'split', text: 'Split Lens' },
              { id: 'photo', text: 'Full Photo' },
            ] as const
          ).map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setMode(item.id);
                }}
                className="min-h-[34px] px-3.5 rounded-full text-[12px] font-medium cursor-pointer transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                style={{
                  background: active ? accentHex : 'transparent',
                  color: active ? '#14100b' : 'rgba(246,238,226,0.82)',
                }}
              >
                {item.id === 'ascii' ? (
                  <Terminal className="w-3.5 h-3.5" />
                ) : item.id === 'photo' ? (
                  <Eye className="w-3.5 h-3.5" />
                ) : null}
                {item.text}
              </button>
            );
          })}
        </div>
        <p className="text-[12px] text-[#f4e8d4]/68 text-center">{label}</p>
      </div>
    </div>
  );
}
