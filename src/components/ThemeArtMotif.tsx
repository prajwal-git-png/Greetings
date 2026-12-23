import { motion } from 'framer-motion';
import type { FestivalType, OccasionId, ThemeVariant } from '../types';

interface ThemeArtMotifProps {
  occasion: OccasionId;
  variant: ThemeVariant;
  festivalType?: FestivalType;
  size?: number;
  className?: string;
}

/**
 * Original layered SVG artwork for each theme — used in the 3D occasion carousel,
 * envelope emblems, story finale, and exported story/print cards.
 */
export function ThemeArtMotif({
  occasion,
  variant,
  festivalType = 'christmas',
  size = 120,
  className = '',
}: ThemeArtMotifProps) {
  const stroke = variant.accentHex;
  const soft = variant.accentSoftHex;

  if (occasion === 'love') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <motion.path
          d="M60 96 C26 74 16 54 22 36 C27 21 44 19 54 31 L60 39 L66 31 C76 19 93 21 98 36 C104 54 94 74 60 96 Z"
          stroke={stroke}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0.2 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.path
          d="M60 84 C36 68 29 53 33 41 C36 31 48 30 55 39 L60 45 L65 39 C72 30 84 31 87 41 C91 53 84 68 60 84 Z"
          fill={soft}
          fillOpacity="0.22"
          stroke={soft}
          strokeWidth="0.9"
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.4 }}
        />
        <circle cx="60" cy="20" r="2" fill={stroke} opacity="0.8" />
        <circle cx="38" cy="18" r="1.4" fill={soft} opacity="0.7" />
        <circle cx="82" cy="18" r="1.4" fill={soft} opacity="0.7" />
      </svg>
    );
  }

  if (occasion === 'wedding') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <path
          d="M22 98 L22 58 C22 30 98 30 98 58 L98 98"
          stroke={soft}
          strokeWidth="1.5"
          strokeDasharray="3 4"
          opacity="0.7"
        />
        <motion.circle
          cx="49"
          cy="64"
          r="20"
          stroke={stroke}
          strokeWidth="2.4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
        />
        <motion.circle
          cx="71"
          cy="64"
          r="20"
          stroke={stroke}
          strokeWidth="2.4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, delay: 0.25, ease: 'easeOut' }}
        />
        <path d="M40 30 Q50 22 60 30 Q70 22 80 30" stroke={soft} strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="60" cy="24" r="3" fill={stroke} opacity="0.85" />
      </svg>
    );
  }

  if (occasion === 'anniversary') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <circle cx="60" cy="60" r="38" stroke={stroke} strokeWidth="1.2" opacity="0.55" />
        <circle cx="60" cy="60" r="32" stroke={soft} strokeWidth="0.9" strokeDasharray="2 3" opacity="0.75" />
        <motion.path
          d="M28 82 C42 42 78 78 92 38"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5 }}
        />
        <motion.path
          d="M28 38 C42 78 78 42 92 82"
          stroke={soft}
          strokeWidth="1.6"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, delay: 0.2 }}
        />
        <circle cx="60" cy="60" r="5" fill={stroke} opacity="0.9" />
      </svg>
    );
  }

  if (occasion === 'friendship') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <rect x="24" y="28" width="44" height="52" rx="4" transform="rotate(-11 46 54)" stroke={soft} strokeWidth="1.6" fill={soft} fillOpacity="0.14" />
        <rect x="52" y="34" width="44" height="52" rx="4" transform="rotate(9 74 60)" stroke={stroke} strokeWidth="1.8" fill={stroke} fillOpacity="0.14" />
        <circle cx="42" cy="24" r="3.5" fill={stroke} />
        <circle cx="88" cy="28" r="2.6" fill={soft} />
        <circle cx="22" cy="78" r="2.2" fill={stroke} opacity="0.8" />
        <circle cx="96" cy="74" r="3" fill={stroke} opacity="0.85" />
      </svg>
    );
  }

  if (occasion === 'birthday') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <rect x="28" y="68" width="64" height="24" rx="6" fill={soft} fillOpacity="0.28" stroke={stroke} strokeWidth="1.6" />
        <path d="M28 76 Q39 83 50 76 T72 76 T92 76" stroke={stroke} strokeWidth="1.5" />
        <rect x="44" y="48" width="6" height="20" rx="2" fill={soft} />
        <rect x="57" y="44" width="6" height="24" rx="2" fill={stroke} />
        <rect x="70" y="48" width="6" height="20" rx="2" fill={soft} />
        <path d="M47 45 Q43 38 47 33 Q51 38 47 45 Z" fill="#fbd383" />
        <path d="M60 41 Q56 33 60 27 Q64 33 60 41 Z" fill="#fbd383" />
        <path d="M73 45 Q69 38 73 33 Q77 38 73 45 Z" fill="#fbd383" />
      </svg>
    );
  }

  if (occasion === 'memorial') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <circle cx="60" cy="40" r="26" fill={stroke} fillOpacity="0.09" />
        <circle cx="60" cy="40" r="14" fill={stroke} fillOpacity="0.16" />
        <path
          d="M60 28 C54 37 54 46 60 50 C66 46 66 37 60 28 Z"
          fill={stroke}
          fillOpacity="0.92"
        />
        <rect x="48" y="54" width="24" height="40" rx="3" fill={soft} fillOpacity="0.22" stroke={soft} strokeWidth="1.4" />
        <line x1="36" y1="94" x2="84" y2="94" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
        <circle cx="32" cy="30" r="1.4" fill={soft} opacity="0.75" />
        <circle cx="88" cy="36" r="1.2" fill={soft} opacity="0.65" />
      </svg>
    );
  }

  if (occasion === 'new_baby') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <path d="M60 12 L60 26" stroke={soft} strokeWidth="1.3" />
        <path d="M26 26 L94 26" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M36 26 L36 52" stroke={soft} strokeWidth="1.1" />
        <path d="M60 26 L60 44" stroke={soft} strokeWidth="1.1" />
        <path d="M84 26 L84 58" stroke={soft} strokeWidth="1.1" />
        <path d="M62 46 A16 16 0 1 0 74 72 A12 12 0 1 1 62 46 Z" fill={stroke} fillOpacity="0.88" />
        <path d="M36 52 L39 58 L45 59 L40 63 L41 69 L36 66 L31 69 L32 63 L27 59 L33 58 Z" fill={soft} />
        <path d="M84 58 L86 62 L91 63 L87 66 L88 71 L84 68 L80 71 L81 66 L77 63 L82 62 Z" fill={soft} />
      </svg>
    );
  }

  if (occasion === 'graduation') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <path d="M60 32 L100 50 L60 68 L20 50 Z" fill={stroke} fillOpacity="0.2" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
        <path d="M36 58 L36 78 C36 86 84 86 84 78 L84 58" stroke={stroke} strokeWidth="1.8" />
        <path d="M94 53 L94 82" stroke={soft} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="94" cy="84" r="3.5" fill={stroke} />
        <path d="M60 16 L60 24 M34 22 L40 28 M86 22 L80 28" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
      </svg>
    );
  }

  if (occasion === 'thank_you' || occasion === 'get_well') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <path d="M26 88 L94 88" stroke={soft} strokeWidth="1.2" opacity="0.7" />
        <path d="M38 88 A22 22 0 0 1 82 88" fill={stroke} fillOpacity="0.2" stroke={stroke} strokeWidth="1.6" />
        <path d="M60 92 L60 40" stroke={soft} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M60 68 C44 68 38 56 42 46 C52 46 59 54 60 68 Z" fill={soft} fillOpacity="0.4" stroke={soft} strokeWidth="1.2" />
        <path d="M60 62 C76 62 82 50 78 40 C68 40 61 48 60 62 Z" fill={stroke} fillOpacity="0.34" stroke={stroke} strokeWidth="1.2" />
        <circle cx="60" cy="36" r="5" fill={stroke} />
      </svg>
    );
  }

  if (occasion === 'festival') {
    if (festivalType === 'diwali') {
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
          <circle cx="60" cy="46" r="24" fill={stroke} fillOpacity="0.16" />
          <path d="M60 28 C51 42 51 54 60 58 C69 54 69 42 60 28 Z" fill={stroke} />
          <path d="M26 68 Q60 96 94 68 Q78 86 60 86 Q42 86 26 68 Z" fill={soft} fillOpacity="0.42" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    }
    if (festivalType === 'eid') {
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
          <path d="M66 26 A28 28 0 1 0 84 78 A22 22 0 1 1 66 26 Z" fill={stroke} fillOpacity="0.88" />
          <path d="M84 36 L86 42 L92 43 L87 47 L88 53 L84 49 L80 53 L81 47 L76 43 L82 42 Z" fill={soft} />
        </svg>
      );
    }
    if (festivalType === 'christmas') {
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
          <path d="M60 20 L84 54 L70 54 L90 80 L30 80 L50 54 L36 54 Z" fill={soft} fillOpacity="0.22" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="54" y="80" width="12" height="14" rx="2" fill={stroke} />
          <circle cx="60" cy="20" r="4.5" fill={stroke} />
        </svg>
      );
    }
    // New Year starburst
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <path d="M60 18 L60 102 M18 60 L102 60 M30 30 L90 90 M90 30 L30 90" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
        <circle cx="60" cy="60" r="14" stroke={soft} strokeWidth="1.6" />
        <circle cx="60" cy="60" r="4" fill={stroke} />
      </svg>
    );
  }

  // Custom / Compass Star
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <circle cx="60" cy="60" r="36" stroke={soft} strokeWidth="1.2" opacity="0.55" />
      <path
        d="M60 18 L68 52 L102 60 L68 68 L60 102 L52 68 L18 60 L52 52 Z"
        fill={stroke}
        fillOpacity="0.22"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="60" r="4.5" fill={stroke} />
    </svg>
  );
}
