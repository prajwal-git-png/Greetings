import type { ArtStyleId, ThemeVariant } from '../types';

interface ArtOrnamentFrameProps {
  artStyle: ArtStyleId;
  variant: ThemeVariant;
  className?: string;
}

/**
 * Quad-language museum ornamental framing:
 * - traditional: scalloped brass filigree corners & delicate corner flourishes
 * - modern: architectural Swiss gallery corner ticks & geometric hairline arc
 * - paper_art: layered hand-cut cotton paper relief scallops with soft shadow depth
 * - oil_painting: antique gilded Baroque museum frame double-molding & leaf rosettes
 */
export function ArtOrnamentFrame({
  artStyle,
  variant,
  className = '',
}: ArtOrnamentFrameProps) {
  const stroke = variant.accentHex;
  const soft = variant.accentSoftHex;

  if (artStyle === 'modern') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] ${className}`}
      >
        <svg className="absolute top-3 left-3 w-7 h-7" viewBox="0 0 28 28" fill="none">
          <path d="M1 12 L1 1 L12 1" stroke={stroke} strokeWidth="1.4" />
        </svg>
        <svg className="absolute top-3 right-3 w-9 h-9" viewBox="0 0 36 36" fill="none">
          <path d="M16 1 A19 19 0 0 1 35 20" stroke={soft} strokeWidth="1.1" opacity="0.65" />
          <circle cx="32" cy="4" r="2" fill={stroke} opacity="0.85" />
        </svg>
        <svg className="absolute bottom-3 left-3 w-10 h-4" viewBox="0 0 40 16" fill="none">
          <line x1="0" y1="14" x2="36" y2="14" stroke={stroke} strokeWidth="1.2" opacity="0.65" />
          <rect x="0" y="9" width="3" height="3" fill={stroke} opacity="0.8" />
        </svg>
        <svg className="absolute bottom-3 right-3 w-7 h-7" viewBox="0 0 28 28" fill="none">
          <path d="M27 16 L27 27 L16 27" stroke={stroke} strokeWidth="1.4" />
        </svg>
      </div>
    );
  }

  if (artStyle === 'paper_art') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] ${className}`}
      >
        {/* Layered recessed paper shadow mat */}
        <div
          className="absolute inset-[7px] rounded-[inherit]"
          style={{
            border: `2px solid ${soft}44`,
            boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.22)',
          }}
        />
        {[
          'top-0 left-0',
          'top-0 right-0 -scale-x-100',
          'bottom-0 left-0 -scale-y-100',
          'bottom-0 right-0 -scale-x-100 -scale-y-100',
        ].map((pos) => (
          <svg
            key={pos}
            className={`absolute w-14 h-14 ${pos}`}
            viewBox="0 0 56 56"
            fill="none"
          >
            <path
              d="M0 0 L52 0 C32 8 18 22 0 52 Z"
              fill={soft}
              fillOpacity="0.18"
            />
            <path
              d="M0 0 L38 0 C22 8 12 18 0 38 Z"
              fill={stroke}
              fillOpacity="0.28"
            />
            <path
              d="M4 26 Q18 20 26 4"
              stroke={soft}
              strokeWidth="1"
              opacity="0.7"
            />
          </svg>
        ))}
      </div>
    );
  }

  if (artStyle === 'oil_painting') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] ${className}`}
      >
        {/* Double museum gilded molding */}
        <div
          className="absolute inset-[6px] rounded-[inherit]"
          style={{
            border: `2px solid ${stroke}7a`,
            boxShadow: 'inset 0 0 0 2px rgba(0,0,0,0.45)',
          }}
        />
        <div
          className="absolute inset-[13px] rounded-[inherit]"
          style={{ border: `1px solid ${soft}44` }}
        />
        {[
          'top-1.5 left-1.5',
          'top-1.5 right-1.5 -scale-x-100',
          'bottom-1.5 left-1.5 -scale-y-100',
          'bottom-1.5 right-1.5 -scale-x-100 -scale-y-100',
        ].map((pos) => (
          <svg
            key={pos}
            className={`absolute w-10 h-10 ${pos}`}
            viewBox="0 0 40 40"
            fill="none"
          >
            <path
              d="M4 22 C4 11 11 4 22 4"
              stroke={stroke}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="9" cy="9" r="3" fill={stroke} />
            <circle cx="9" cy="9" r="1.2" fill="#fff3d2" />
          </svg>
        ))}
      </div>
    );
  }

  // Traditional filigree corners & mandala medallions
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] ${className}`}
    >
      <div
        className="absolute inset-[9px] rounded-[inherit]"
        style={{ border: `1px solid ${stroke}38` }}
      />
      {[
        'top-2 left-2',
        'top-2 right-2 -scale-x-100',
        'bottom-2 left-2 -scale-y-100',
        'bottom-2 right-2 -scale-x-100 -scale-y-100',
      ].map((pos) => (
        <svg
          key={pos}
          className={`absolute w-11 h-11 ${pos}`}
          viewBox="0 0 44 44"
          fill="none"
        >
          <path d="M3 28 C3 14 14 3 28 3" stroke={stroke} strokeWidth="1.2" opacity="0.72" />
          <path
            d="M3 18 C3 10 10 3 18 3 C14 9 9 14 3 18 Z"
            fill={soft}
            fillOpacity="0.22"
            stroke={stroke}
            strokeWidth="0.9"
          />
          <path d="M6 22 Q12 18 10 10 Q18 12 22 6" stroke={stroke} strokeWidth="0.9" opacity="0.8" />
          <circle cx="8" cy="8" r="2" fill={stroke} opacity="0.85" />
        </svg>
      ))}
    </div>
  );
}

interface ArtStyleToggleProps {
  value: ArtStyleId;
  onChange: (next: ArtStyleId) => void;
  accentHex: string;
  isLight?: boolean;
  compact?: boolean;
  className?: string;
}

const EDITION_OPTIONS: Array<{ id: ArtStyleId; label: string; short: string }> = [
  { id: 'traditional', label: 'Traditional', short: 'Classic' },
  { id: 'paper_art', label: 'Paper Art', short: 'Paper' },
  { id: 'oil_painting', label: 'Oil Painting', short: 'Oil' },
  { id: 'modern', label: 'Modern', short: 'Modern' },
];

/**
 * Compact 4-edition art style selector fitting comfortably at 360px wide.
 */
export function ArtStyleToggle({
  value,
  onChange,
  accentHex,
  isLight = false,
  compact = false,
  className = '',
}: ArtStyleToggleProps) {
  return (
    <div
      role="tablist"
      aria-label="Art edition"
      className={`inline-flex items-center p-1 rounded-full max-w-full overflow-x-auto no-scrollbar ${className}`}
      style={{
        background: isLight ? 'rgba(30, 24, 20, 0.08)' : 'rgba(18, 14, 17, 0.86)',
        border: `1px solid ${accentHex}40`,
      }}
    >
      {EDITION_OPTIONS.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={(e) => {
              e.stopPropagation();
              onChange(opt.id);
            }}
            className="min-h-[32px] px-2.5 sm:px-3.5 rounded-full text-[11px] sm:text-[12px] font-medium tracking-[0.02em] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            style={{
              background: active ? accentHex : 'transparent',
              color: active
                ? isLight
                  ? '#fffaf4'
                  : '#18110c'
                : isLight
                  ? 'rgba(32,26,22,0.78)'
                  : 'rgba(248,240,228,0.8)',
            }}
          >
            {compact ? opt.short : opt.label}
          </button>
        );
      })}
    </div>
  );
}
