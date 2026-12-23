import { motion, useTransform, type MotionValue } from 'framer-motion';
import type { ArtStyleId, ThemeVariant } from '../types';

interface ScrubbedEnvelopeProps {
  /** Normalized 0..1 progress driving the 3D flap opening & card rise */
  progress: MotionValue<number>;
  artStyle: ArtStyleId;
  variant: ThemeVariant;
  displayFont: string;
  recipientName: string;
  senderName: string;
  headline: string;
  isSolemn?: boolean;
  onSealTap?: () => void;
  className?: string;
}

/**
 * Paperless Post / Greenvelope-inspired GPU-composited 3D envelope.
 * Animates exclusively transform & opacity driven by a Framer Motion MotionValue,
 * eliminating React re-renders during scroll.
 */
export function ScrubbedEnvelope({
  progress,
  artStyle,
  variant,
  displayFont,
  recipientName,
  senderName,
  headline,
  isSolemn = false,
  onSealTap,
  className = '',
}: ScrubbedEnvelopeProps) {
  // Smooth multi-stage unboxing choreography (0 -> 1)
  const envelopeScale = useTransform(progress, [0, 0.35, 1], [0.95, 1.0, 0.96]);
  const envelopeY = useTransform(progress, [0, 0.5, 1], [12, 0, 52]);
  const flapRotateX = useTransform(progress, [0.06, 0.48], [0, -174]);
  const flapZ = useTransform(progress, [0.06, 0.28, 0.29], [30, 30, 6]);
  const sealScale = useTransform(progress, [0.02, 0.18, 0.26], [1, 1.06, 0.65]);
  const sealOpacity = useTransform(progress, [0.02, 0.2, 0.3], [1, 0.92, 0]);
  const cardTranslateY = useTransform(progress, [0.22, 0.78, 1], [20, -118, -142]);
  const cardScale = useTransform(progress, [0.22, 0.85], [0.94, 1.02]);
  const cardShadowOpacity = useTransform(progress, [0.2, 0.75], [0.18, 0.48]);
  const sheenX = useTransform(progress, [0.1, 0.9], ['-130%', '140%']);

  const isModern = artStyle === 'modern';
  const paperBase = isModern ? '#f2efe9' : '#f7f1e6';
  const envOuter = isSolemn
    ? '#23262b'
    : variant.isLightSurface
      ? '#ece4d7'
      : isModern
        ? '#1c1d22'
        : '#351722';
  const envFlap = isSolemn
    ? '#2c3037'
    : variant.isLightSurface
      ? '#e2d7c6'
      : isModern
        ? '#25272e'
        : '#441e2c';
  const envSide = isSolemn
    ? '#1c1f24'
    : variant.isLightSurface
      ? '#d8cbb7'
      : isModern
        ? '#16171b'
        : '#2a121b';
  const linerBg = isSolemn
    ? 'linear-gradient(145deg, #272c33 0%, #15181d 100%)'
    : isModern
      ? `linear-gradient(145deg, #17181d 0%, ${variant.accentHex}33 100%)`
      : `radial-gradient(circle at 50% 35%, ${variant.accentHex}44 0%, #1b0b12 72%)`;
  const textOnCard = '#1d1714';
  const accentOnCard = variant.qrDark || '#5a3922';

  return (
    <motion.div
      style={{
        scale: envelopeScale,
        y: envelopeY,
        perspective: 1400,
      }}
      className={`relative mx-auto w-full max-w-[330px] sm:max-w-[376px] aspect-[1.42/1] select-none will-change-transform ${className}`}
    >
      {/* Ground contact shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-7 left-[8%] right-[8%] h-10 rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.16) 52%, transparent 76%)',
        }}
      />

      {/* Envelope interior back wall + custom designer liner */}
      <div
        className="absolute inset-0 rounded-[10px] overflow-hidden"
        style={{
          background: linerBg,
          border: `1px solid ${variant.accentHex}38`,
          boxShadow: 'inset 0 2px 18px rgba(0,0,0,0.45)',
        }}
      >
        {/* Subtle liner art pattern */}
        {isModern ? (
          <svg
            aria-hidden="true"
            className="absolute inset-0 w-full h-full opacity-35"
            viewBox="0 0 360 250"
            fill="none"
          >
            <line x1="0" y1="62" x2="360" y2="62" stroke={variant.accentHex} strokeWidth="0.6" />
            <line x1="0" y1="125" x2="360" y2="125" stroke={variant.accentHex} strokeWidth="0.6" />
            <circle cx="180" cy="84" r="56" stroke={variant.accentHex} strokeWidth="0.8" />
            <circle cx="180" cy="84" r="32" stroke={variant.accentHex} strokeWidth="0.6" />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            className="absolute inset-0 w-full h-full opacity-30"
            viewBox="0 0 360 250"
            fill="none"
          >
            <path
              d="M40 120 Q110 20 180 78 Q250 20 320 120"
              stroke={variant.accentHex}
              strokeWidth="0.8"
            />
            <path
              d="M72 135 Q130 58 180 96 Q230 58 288 135"
              stroke={variant.accentHex}
              strokeWidth="0.7"
            />
            <circle cx="180" cy="64" r="3" fill={variant.accentHex} />
            <circle cx="122" cy="54" r="2" fill={variant.accentHex} />
            <circle cx="238" cy="54" r="2" fill={variant.accentHex} />
          </svg>
        )}
      </div>

      {/* Rising letterpress cotton card */}
      <motion.div
        style={{
          y: cardTranslateY,
          scale: cardScale,
          background: paperBase,
          color: textOnCard,
          border: `1px solid ${variant.accentHex}66`,
        }}
        className="absolute left-[6%] right-[6%] top-[6%] bottom-[8%] z-10 rounded-[6px] p-5 sm:p-6 flex flex-col items-center justify-between text-center overflow-hidden will-change-transform shadow-[0_18px_40px_rgba(0,0,0,0.28)]"
      >
        {/* Dynamic depth tint */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: cardShadowOpacity }}
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/15"
        />

        {/* Inner cotton letterpress border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[8px] rounded-[3px]"
          style={{
            border: isModern
              ? `1px solid ${accentOnCard}30`
              : `1px double ${accentOnCard}52`,
          }}
        />

        {/* Sweeping foil light highlight */}
        <motion.div
          aria-hidden="true"
          style={{ x: sheenX }}
          className="pointer-events-none absolute inset-y-0 w-24 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent"
        />

        <span
          className="relative z-10 text-[9.5px] tracking-[0.26em] uppercase font-medium"
          style={{ color: accentOnCard }}
        >
          {isSolemn ? 'In quiet remembrance' : isModern ? 'Private edition' : 'For you'}
        </span>

        <div className="relative z-10 space-y-1.5 px-1">
          <div
            className="text-[30px] sm:text-[36px] leading-[1.06] break-words"
            style={{ fontFamily: displayFont, color: accentOnCard }}
          >
            {recipientName}
          </div>
          <p className="text-[11px] sm:text-[12px] leading-snug text-[#463a33] line-clamp-2 max-w-[230px] mx-auto">
            {headline}
          </p>
        </div>

        <span className="relative z-10 text-[10px] tracking-[0.18em] uppercase text-[#6f5d52]">
          {isSolemn ? `Remembered by ${senderName}` : `From ${senderName}`}
        </span>
      </motion.div>

      {/* Left envelope fold */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[10px] overflow-hidden"
        style={{
          clipPath: 'polygon(0 0, 52% 54%, 0 100%)',
          background: `linear-gradient(125deg, ${envSide} 0%, ${envOuter} 100%)`,
          borderLeft: `1px solid ${variant.accentHex}26`,
        }}
      />

      {/* Right envelope fold */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[10px] overflow-hidden"
        style={{
          clipPath: 'polygon(100% 0, 48% 54%, 100% 100%)',
          background: `linear-gradient(235deg, ${envSide} 0%, ${envOuter} 100%)`,
          borderRight: `1px solid ${variant.accentHex}26`,
        }}
      />

      {/* Bottom envelope pocket */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[10px] overflow-hidden"
        style={{
          clipPath: 'polygon(0 100%, 50% 44%, 100% 100%)',
          background: `linear-gradient(180deg, ${envFlap} 0%, ${envOuter} 55%, ${envSide} 100%)`,
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14)',
        }}
      />

      {/* Crisp gold seam edge */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[21] w-full h-full"
        viewBox="0 0 360 253"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M2 251 L180 111 L358 251"
          stroke={variant.accentHex}
          strokeOpacity="0.34"
          strokeWidth="1"
        />
      </svg>

      {/* Top 3D Hinged Flap */}
      <motion.div
        style={{
          rotateX: flapRotateX,
          zIndex: flapZ,
          transformOrigin: 'top center',
          transformStyle: 'preserve-3d',
        }}
        className="absolute inset-x-0 top-0 h-[58%] will-change-transform pointer-events-none"
      >
        {/* Exterior triangular flap */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
            background: `linear-gradient(180deg, ${envFlap} 0%, ${envOuter} 100%)`,
            borderTop: `1px solid ${variant.accentHex}3d`,
            backfaceVisibility: 'hidden',
          }}
        />
        {/* Foil border along flap edge */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 360 147"
          preserveAspectRatio="none"
          fill="none"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <path
            d="M3 2 L180 143 L357 2"
            stroke={variant.accentHex}
            strokeOpacity="0.48"
            strokeWidth="1.2"
          />
        </svg>
        {/* Interior flap liner visible once flipped open */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
            background: linerBg,
            transform: 'rotateX(180deg)',
            backfaceVisibility: 'hidden',
          }}
        />
      </motion.div>

      {/* Tactile Wax Seal / Modern Brushed Disc */}
      <motion.button
        type="button"
        onClick={onSealTap}
        aria-label={isSolemn ? 'Open tribute envelope' : 'Break seal and open envelope'}
        style={{
          scale: sealScale,
          opacity: sealOpacity,
          zIndex: 35,
          background: isSolemn
            ? 'radial-gradient(circle at 35% 30%, #8f96a0 0%, #525861 58%, #343940 100%)'
            : isModern
              ? `linear-gradient(140deg, #fff1c9 0%, ${variant.accentHex} 48%, #7d5b28 100%)`
              : 'radial-gradient(circle at 32% 28%, #c95868 0%, #862134 56%, #4c111d 100%)',
          boxShadow: isModern
            ? '0 10px 26px rgba(0,0,0,0.45), inset 0 1px 1px rgba(255,255,255,0.65)'
            : '0 10px 24px rgba(0,0,0,0.5), inset 0 2px 3px rgba(255,220,200,0.38)',
          border: `1.5px solid ${variant.accentHex}99`,
        }}
        className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 w-[64px] h-[64px] rounded-full flex items-center justify-center cursor-pointer transition-transform active:scale-95 will-change-transform"
      >
        <span
          className="text-[22px] tracking-tight"
          style={{
            fontFamily: "'Cinzel', Georgia, serif",
            color: isModern ? '#1e160d' : '#f8e6bd',
            textShadow: isModern ? 'none' : '0 1px 2px rgba(0,0,0,0.55)',
          }}
        >
          {recipientName.trim().charAt(0).toUpperCase() || 'V'}
        </span>
      </motion.button>
    </motion.div>
  );
}
