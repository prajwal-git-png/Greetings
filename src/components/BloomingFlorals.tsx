import { motion, useTransform, type MotionValue } from 'framer-motion';
import type { OccasionId } from '../types';

interface BloomingFloralsProps {
  /** Normalized 0..1 scroll progress driving the blossom opening */
  progress: MotionValue<number>;
  occasion: OccasionId;
  accentHex: string;
  className?: string;
}

function getFloralPalette(occasion: OccasionId, accentHex: string) {
  switch (occasion) {
    case 'memorial':
      return { petalA: '#dde1e6', petalB: '#aeb5bf', leaf: '#6d757e', center: '#d6c297' };
    case 'love':
      return { petalA: '#e8b4bc', petalB: '#a12d44', leaf: '#3d5948', center: '#f2d394' };
    case 'wedding':
    case 'new_baby':
      return { petalA: '#f7f1e6', petalB: '#e3d2c3', leaf: '#8da18a', center: accentHex };
    case 'birthday':
      return { petalA: '#f2c1dc', petalB: '#b83c7c', leaf: '#3f6259', center: '#f4c66a' };
    case 'anniversary':
      return { petalA: '#f4e3bd', petalB: '#c89e4b', leaf: '#2d5c48', center: '#fff3d4' };
    default:
      return { petalA: '#f2e0c4', petalB: accentHex, leaf: '#5c725e', center: '#fff2d2' };
  }
}

function PaperBlossom({
  cx,
  cy,
  scale,
  petalA,
  petalB,
  center,
}: {
  cx: number;
  cy: number;
  scale: number;
  petalA: string;
  petalB: string;
  center: string;
}) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={`outer-${deg}`}
          cx="0"
          cy="-18"
          rx="11"
          ry="18"
          fill={petalB}
          opacity="0.88"
          transform={`rotate(${deg})`}
        />
      ))}
      {[30, 90, 150, 210, 270, 330].map((deg) => (
        <ellipse
          key={`inner-${deg}`}
          cx="0"
          cy="-12"
          rx="8"
          ry="13"
          fill={petalA}
          opacity="0.94"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle cx="0" cy="0" r="6" fill={center} />
    </g>
  );
}

/**
 * Scroll-blooming paper-cut botanical blossoms framing corners.
 * Pure GPU scale/rotate transform driven by MotionValue (ZERO React re-renders).
 */
export function BloomingFlorals({
  progress,
  occasion,
  accentHex,
  className = '',
}: BloomingFloralsProps) {
  const palette = getFloralPalette(occasion, accentHex);

  const bloomScale = useTransform(progress, [0, 0.35, 0.85], [0.48, 0.96, 1.08]);
  const bloomRotateLeft = useTransform(progress, [0, 1], [-18, 8]);
  const bloomRotateRight = useTransform(progress, [0, 1], [18, -8]);
  const bloomOpacity = useTransform(progress, [0, 0.18, 0.85, 1], [0.35, 0.92, 0.95, 0.72]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[15] overflow-hidden ${className}`}
    >
      {/* Top-left paper-cut branch & blooming flower */}
      <motion.svg
        viewBox="0 0 180 180"
        className="absolute -top-6 -left-6 w-36 h-36 sm:w-48 sm:h-48 will-change-transform origin-top-left"
        style={{
          scale: bloomScale,
          rotate: bloomRotateLeft,
          opacity: bloomOpacity,
        }}
        fill="none"
      >
        <path
          d="M-4 8 Q58 26 96 84"
          stroke={palette.leaf}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <ellipse cx="44" cy="24" rx="18" ry="8" fill={palette.leaf} opacity="0.72" transform="rotate(22 44 24)" />
        <ellipse cx="22" cy="56" rx="16" ry="7" fill={palette.leaf} opacity="0.62" transform="rotate(-18 22 56)" />
        <ellipse cx="76" cy="56" rx="14" ry="6" fill={palette.leaf} opacity="0.75" transform="rotate(52 76 56)" />
        <PaperBlossom cx={54} cy={46} scale={0.95} petalA={palette.petalA} petalB={palette.petalB} center={palette.center} />
        <PaperBlossom cx={96} cy={84} scale={0.62} petalA={palette.petalA} petalB={palette.petalB} center={palette.center} />
      </motion.svg>

      {/* Top-right mirrored blossom */}
      <motion.svg
        viewBox="0 0 180 180"
        className="absolute -top-6 -right-6 w-36 h-36 sm:w-48 sm:h-48 will-change-transform origin-top-right -scale-x-100"
        style={{
          scale: bloomScale,
          rotate: bloomRotateRight,
          opacity: bloomOpacity,
        }}
        fill="none"
      >
        <path
          d="M-4 8 Q58 26 96 84"
          stroke={palette.leaf}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <ellipse cx="44" cy="24" rx="18" ry="8" fill={palette.leaf} opacity="0.72" transform="rotate(22 44 24)" />
        <ellipse cx="22" cy="56" rx="16" ry="7" fill={palette.leaf} opacity="0.62" transform="rotate(-18 22 56)" />
        <PaperBlossom cx={56} cy={44} scale={0.86} petalA={palette.petalA} petalB={palette.petalB} center={palette.center} />
        <PaperBlossom cx={92} cy={78} scale={0.56} petalA={palette.petalA} petalB={palette.petalB} center={palette.center} />
      </motion.svg>

      {/* Bottom-left subtle paper blossom */}
      <motion.svg
        viewBox="0 0 160 160"
        className="absolute -bottom-8 -left-6 w-28 h-28 sm:w-40 sm:h-40 will-change-transform origin-bottom-left hidden sm:block"
        style={{
          scale: bloomScale,
          rotate: bloomRotateRight,
          opacity: bloomOpacity,
        }}
        fill="none"
      >
        <path d="M-4 156 Q48 112 88 94" stroke={palette.leaf} strokeWidth="2.2" />
        <ellipse cx="46" cy="126" rx="16" ry="7" fill={palette.leaf} opacity="0.65" transform="rotate(-28 46 126)" />
        <PaperBlossom cx={52} cy={104} scale={0.82} petalA={palette.petalA} petalB={palette.petalB} center={palette.center} />
      </motion.svg>

      {/* Bottom-right subtle paper blossom */}
      <motion.svg
        viewBox="0 0 160 160"
        className="absolute -bottom-8 -right-6 w-28 h-28 sm:w-40 sm:h-40 will-change-transform origin-bottom-right -scale-x-100 hidden sm:block"
        style={{
          scale: bloomScale,
          rotate: bloomRotateLeft,
          opacity: bloomOpacity,
        }}
        fill="none"
      >
        <path d="M-4 156 Q48 112 88 94" stroke={palette.leaf} strokeWidth="2.2" />
        <ellipse cx="46" cy="126" rx="16" ry="7" fill={palette.leaf} opacity="0.65" transform="rotate(-28 46 126)" />
        <PaperBlossom cx={52} cy={104} scale={0.82} petalA={palette.petalA} petalB={palette.petalB} center={palette.center} />
      </motion.svg>
    </div>
  );
}
