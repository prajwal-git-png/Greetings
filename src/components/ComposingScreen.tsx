import { motion } from 'framer-motion';
import { getThemeConfig, resolveThemeVariant } from '../themes';
import { ThemeBackdrop } from './ThemeBackdrop';
import { ThemeArtMotif } from './ThemeArtMotif';
import type { CustomPaletteId, CustomParticleId, FestivalType, OccasionId } from '../types';

interface ComposingScreenProps {
  occasion: OccasionId;
  festivalType: FestivalType;
  customPalette: CustomPaletteId;
  customParticle: CustomParticleId;
  recipientName: string;
}

export function ComposingScreen({
  occasion,
  festivalType,
  customPalette,
  customParticle,
  recipientName,
}: ComposingScreenProps) {
  const theme = getThemeConfig(occasion);
  const variant = resolveThemeVariant(occasion, 0, festivalType, customPalette);

  return (
    <div className="relative flex-1 flex flex-col items-center justify-center px-8 text-center overflow-hidden">
      <ThemeBackdrop
        occasion={occasion}
        variant={variant}
        festivalType={festivalType}
        customParticle={customParticle}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: theme.isSolemn ? 1.1 : 0.7 }}
        className="relative z-10 flex flex-col items-center"
      >
        <div className="relative mb-8">
          <div
            aria-hidden="true"
            className="absolute -inset-6 rounded-full blur-2xl"
            style={{
              background: variant.accentHex,
              opacity: theme.isSolemn ? 0.16 : 0.28,
              animation: `velora-glow-pulse ${theme.isSolemn ? '3.6s' : '2s'} ease-in-out infinite`,
            }}
          />
          <ThemeArtMotif
            occasion={occasion}
            variant={variant}
            festivalType={festivalType}
            size={128}
            className="relative"
          />
        </div>

        <h2
          className="text-[38px] leading-tight mb-3"
          style={{ fontFamily: theme.displayFont, color: variant.accentHex }}
        >
          {theme.isSolemn ? `Preparing a quiet tribute` : `Composing for ${recipientName || 'you'}`}
        </h2>
        <p className="text-[14px] max-w-[260px]" style={{ color: variant.textMuted }}>
          {theme.isSolemn
            ? 'Arranging gentle words and soft candlelight…'
            : 'Weaving your words, wishes, and sealed envelope…'}
        </p>

        {/* Quiet hairline progress shimmer */}
        <div
          className="w-40 h-[2px] mt-8 rounded-full overflow-hidden"
          style={{ background: `${variant.accentHex}28` }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{ background: variant.accentHex }}
            initial={{ width: '6%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 2.3, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </motion.div>
    </div>
  );
}
