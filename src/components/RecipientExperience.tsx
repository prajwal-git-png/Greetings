import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowDown,
  ArrowUp,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

import { getThemeConfig, resolveThemeVariant } from '../themes';
import {
  OIL_PAINTING,
  PAPERCUT_GARDEN,
  PLATE_MEMORIAL,
  getEditorialPlate,
} from '../data/editorialPlates';
import { ScrubbedEnvelope } from './ScrubbedEnvelope';
import { ScratchRevealCard } from './ScratchRevealCard';
import { AsciiPhotoReveal } from './AsciiPhotoReveal';
import { BloomingFlorals } from './BloomingFlorals';
import { InteractiveRituals } from './InteractiveRituals';
import { ArtOrnamentFrame, ArtStyleToggle } from './ArtOrnamentFrame';
import { ThemeArtMotif } from './ThemeArtMotif';
import { ambientAudio } from '../lib/ambientAudio';
import { triggerHaptic } from '../lib/security';
import type {
  ArtStyleId,
  CustomPaletteId,
  CustomParticleId,
  FestivalType,
  OccasionId,
  WishItem,
} from '../types';

export interface StoryPhoto {
  id: string;
  dataUrl: string;
  caption?: string;
}

export interface RecipientStoryData {
  occasion: OccasionId;
  artStyle?: ArtStyleId;
  festivalType?: FestivalType;
  customPalette?: CustomPaletteId;
  customParticle?: CustomParticleId;
  recipientName: string;
  senderName: string;
  ageOrYears?: number;
  variantIndex: number;
  headline: string;
  letter: string;
  wishes: [WishItem, WishItem, WishItem];
  quote: string;
  signOff: string;
  photos: StoryPhoto[];
}

interface RecipientExperienceProps {
  data: RecipientStoryData;
  isPreviewMode?: boolean;
  onClosePreview?: () => void;
  onSendOneBack: () => void;
}

/**
 * Lag-free scroll-driven editorial keepsake exhibition featuring:
 * - Scroll-blooming paper-cut botanical blossoms
 * - 3D scroll-scrubbed envelope unboxing
 * - Metallic Scratch-to-Reveal photo/painting veil
 * - Colorful ASCII Art hover/drag reveal game (disabled for solemn Memorial)
 * - Heavy-stock letterpress letter & 3D flipping wish cards
 */
export function RecipientExperience({
  data,
  isPreviewMode = false,
  onClosePreview,
  onSendOneBack,
}: RecipientExperienceProps) {
  const theme = getThemeConfig(data.occasion);
  const variant = resolveThemeVariant(
    data.occasion,
    data.variantIndex,
    data.festivalType,
    data.customPalette
  );
  const isLight = Boolean(variant.isLightSurface);

  const [artStyle, setArtStyle] = useState<ArtStyleId>(
    data.artStyle || 'traditional'
  );
  const [audioOn, setAudioOn] = useState(false);
  const [flippedWishes, setFlippedWishes] = useState<boolean[]>([
    false,
    false,
    false,
  ]);
  const [candlesLit, setCandlesLit] = useState<boolean[]>([true, true, true]);
  const [memorialCandleLit, setMemorialCandleLit] = useState(false);

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const envelopeSectionRef = useRef<HTMLElement | null>(null);
  const dedicationRef = useRef<HTMLElement | null>(null);
  const confettiFiredRef = useRef(false);

  useEffect(() => {
    setArtStyle(data.artStyle || 'traditional');
  }, [data.artStyle]);

  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  const { scrollYProgress } = useScroll({ container: scrollerRef });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 28,
    restDelta: 0.001,
  });

  const { scrollYProgress: envelopeScroll } = useScroll({
    container: scrollerRef,
    target: envelopeSectionRef,
    offset: ['start start', 'end 60%'],
  });
  const smoothEnvelope = useSpring(envelopeScroll, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });
  const bgPlateScale = useTransform(smoothEnvelope, [0, 1], [1.0, 1.1]);
  const bgPlateY = useTransform(smoothEnvelope, [0, 1], ['0%', '10%']);

  const plate = useMemo(
    () => getEditorialPlate(data.occasion, artStyle, data.festivalType),
    [data.occasion, artStyle, data.festivalType]
  );

  const letterLines = useMemo(
    () =>
      data.letter
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean),
    [data.letter]
  );

  const toggleAudio = () => {
    triggerHaptic(8);
    if (audioOn) {
      ambientAudio.stop();
      setAudioOn(false);
    } else {
      ambientAudio.start(
        theme.musicNotes,
        theme.musicTempoMs,
        Boolean(theme.isSolemn)
      );
      setAudioOn(true);
    }
  };

  const fireCelebrationConfetti = useCallback(() => {
    if (!theme.allowCelebration || theme.isSolemn) return;
    if (confettiFiredRef.current) return;
    confettiFiredRef.current = true;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    confetti({
      particleCount: 55,
      spread: 68,
      origin: { y: 0.65 },
      colors: [variant.accentHex, variant.accentSoftHex, '#ffffff'],
      disableForReducedMotion: true,
    });
  }, [theme.allowCelebration, theme.isSolemn, variant.accentHex, variant.accentSoftHex]);

  const handleBlowCandle = (idx: number) => {
    triggerHaptic(12);
    setCandlesLit((prev) => {
      const next = prev.map((lit, i) => (i === idx ? false : lit));
      if (next.every((lit) => !lit)) {
        fireCelebrationConfetti();
      }
      return next;
    });
  };

  const paperBg = isLight
    ? '#faf6ee'
    : theme.isSolemn
      ? '#16191e'
      : artStyle === 'modern'
        ? '#121318'
        : artStyle === 'paper_art'
          ? '#18201b'
          : artStyle === 'oil_painting'
            ? '#1c140e'
            : '#1e1016';
  const paperText = isLight ? '#221b16' : variant.textPrimary;
  const paperMuted = isLight ? '#5a4a40' : variant.textMuted;

  const scratchImage =
    data.photos[0]?.dataUrl ||
    (theme.isSolemn
      ? PLATE_MEMORIAL
      : artStyle === 'paper_art'
        ? PAPERCUT_GARDEN
        : OIL_PAINTING);
  const scratchAlt =
    data.photos[0]?.caption ||
    (theme.isSolemn
      ? 'Candlelit slate remembrance still life'
      : 'Classical botanical artwork');
  const asciiImage =
    data.photos[1]?.dataUrl || data.photos[0]?.dataUrl || plate.src;

  return (
    <div
      className="relative w-full h-dvh-safe overflow-hidden"
      style={{ background: variant.backgroundCss }}
    >
      {/* Top hairline progress bar */}
      <motion.div
        aria-hidden="true"
        style={{
          scaleX: smoothProgress,
          transformOrigin: '0% 50%',
          background: variant.accentHex,
        }}
        className="fixed top-0 inset-x-0 h-[2.5px] z-50 will-change-transform"
      />

      {/* Scroll-blooming botanical florals matched to occasion */}
      <BloomingFlorals
        progress={smoothProgress}
        occasion={data.occasion}
        accentHex={variant.accentHex}
      />

      {/* Preview close button */}
      {isPreviewMode && onClosePreview && (
        <button
          type="button"
          onClick={onClosePreview}
          aria-label="Close preview"
          className="fixed top-4 right-4 z-50 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
          style={{
            background: 'rgba(14,10,12,0.78)',
            color: '#f8f0e2',
            border: `1px solid ${variant.accentHex}55`,
          }}
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Smooth native scroll container */}
      <div
        ref={scrollerRef}
        className="relative z-10 w-full h-full overflow-y-auto overflow-x-hidden velora-scroll scroll-smooth"
      >
        {/* ───────── CHAPTER 1: Scroll-Scrubbed Sealed Envelope ───────── */}
        <section
          ref={envelopeSectionRef}
          className="relative min-h-[168dvh] w-full"
        >
          <div className="sticky top-0 h-[100dvh] flex flex-col items-center justify-center overflow-hidden px-5 pt-10 pb-20">
            <motion.div
              style={{ scale: bgPlateScale, y: bgPlateY }}
              className="absolute inset-0 z-0 will-change-transform"
            >
              <img
                src={plate.src}
                alt={plate.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                style={{ objectPosition: plate.objectPosition }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{ background: plate.tintOverlay }}
              />
            </motion.div>

            <div className="relative z-10 text-center space-y-1.5 mb-12 sm:mb-14">
              <p className="text-[11px] tracking-[0.28em] uppercase text-[#f6ead0]/90">
                {theme.isSolemn
                  ? 'In quiet remembrance'
                  : `${plate.editionLabel} • For ${data.recipientName}`}
              </p>
              <p className="text-[13px] text-[#f6ead0]/75">
                {theme.isSolemn
                  ? 'Scroll gently to open this tribute'
                  : 'Scroll to break the seal and unfold'}
              </p>
            </div>

            <div className="relative z-10 w-full flex justify-center pt-5">
              <ScrubbedEnvelope
                progress={smoothEnvelope}
                artStyle={artStyle}
                variant={variant}
                displayFont={theme.displayFont}
                recipientName={data.recipientName}
                senderName={data.senderName}
                headline={data.headline}
                isSolemn={theme.isSolemn}
                onSealTap={() => {
                  triggerHaptic(12);
                  dedicationRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  });
                }}
              />
            </div>

            <div className="relative z-10 mt-12 flex items-center gap-2 text-[11px] tracking-[0.22em] uppercase text-[#f6ead0]/75">
              <ArrowDown className="w-3.5 h-3.5" />
              <span>Scroll</span>
            </div>
          </div>
        </section>

        {/* ───────── CHAPTER 2: Typographic Dedication & Editorial Plate ───────── */}
        <section
          ref={dedicationRef}
          className="relative py-20 sm:py-28 px-5 sm:px-10"
          style={{ background: variant.backgroundCss }}
        >
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="md:col-span-6 space-y-5 text-center md:text-left"
            >
              <p
                className="text-[11px] tracking-[0.26em] uppercase"
                style={{ color: variant.textMuted }}
              >
                {theme.label}
                {data.ageOrYears
                  ? ` • ${data.ageOrYears} ${data.occasion === 'anniversary' ? 'Years' : 'Chapter'}`
                  : ''}
              </p>

              <h1
                className="text-[clamp(2.8rem,9vw,5rem)] leading-[0.98] break-words"
                style={{
                  fontFamily: theme.displayFont,
                  color: variant.accentHex,
                }}
              >
                {data.recipientName}
              </h1>

              <p
                className="text-[18px] sm:text-[21px] leading-relaxed max-w-[34ch] mx-auto md:mx-0"
                style={{
                  fontFamily: theme.bodyFont,
                  color: variant.textPrimary,
                }}
              >
                {data.headline}
              </p>

              <div
                className="w-14 h-[1px] mx-auto md:mx-0"
                style={{ background: variant.accentHex, opacity: 0.55 }}
              />

              <p
                className="text-[13px] tracking-[0.14em] uppercase"
                style={{ color: variant.textMuted }}
              >
                {theme.isSolemn
                  ? `Remembered with love by ${data.senderName}`
                  : `With warmth from ${data.senderName}`}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="md:col-span-6"
            >
              <div
                className="relative aspect-[3/4] max-w-[380px] mx-auto rounded-[22px] overflow-hidden shadow-[0_26px_70px_rgba(0,0,0,0.42)]"
                style={{ border: `1px solid ${variant.accentHex}44` }}
              >
                <img
                  src={plate.src}
                  alt={plate.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  style={{ objectPosition: plate.objectPosition }}
                />
                <ArtOrnamentFrame artStyle={artStyle} variant={variant} />
              </div>
            </motion.div>
          </div>
        </section>

        {/* ───────── CHAPTER 3: Interactive Scratch Foil & ASCII Art Reveal ───────── */}
        <section
          className="relative py-16 sm:py-24 px-5 sm:px-10"
          style={{
            background: isLight
              ? 'rgba(30,24,20,0.05)'
              : 'rgba(0,0,0,0.22)',
          }}
        >
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="text-center space-y-1.5">
              <p
                className="text-[11px] tracking-[0.26em] uppercase"
                style={{ color: variant.textMuted }}
              >
                {theme.isSolemn
                  ? 'A quiet keepsake to unveil'
                  : 'Interactive art studio'}
              </p>
              <h2
                className="text-[clamp(1.9rem,6vw,3rem)] leading-tight"
                style={{
                  fontFamily: theme.displayFont,
                  color: variant.accentHex,
                }}
              >
                {theme.isSolemn
                  ? 'Unveil the tribute'
                  : 'Scratch & decode your keepsake'}
              </h2>
            </div>

            <div
              className={`grid grid-cols-1 gap-10 items-start ${
                theme.isSolemn ? 'max-w-md mx-auto' : 'md:grid-cols-2'
              }`}
            >
              <div className="space-y-3 text-center">
                <p
                  className="text-[11px] tracking-[0.2em] uppercase"
                  style={{ color: variant.textMuted }}
                >
                  {data.photos[0] ? 'Hidden memory' : plate.editionLabel}
                </p>
                <ScratchRevealCard
                  imageSrc={scratchImage}
                  imageAlt={scratchAlt}
                  title={theme.isSolemn ? 'Brush gently' : 'Scratch to reveal'}
                  caption={data.photos[0]?.caption || plate.caption}
                  foilColor={
                    data.occasion === 'love'
                      ? 'rose'
                      : data.occasion === 'new_baby'
                        ? 'silver'
                        : 'gold'
                  }
                  isSolemn={theme.isSolemn}
                />
              </div>

              {/* Colorful ASCII Hover Game (strictly hidden on solemn Memorial themes) */}
              {!theme.isSolemn && (
                <div className="space-y-3 text-center">
                  <p
                    className="text-[11px] tracking-[0.2em] uppercase"
                    style={{ color: variant.textMuted }}
                  >
                    Code-glyph portrait
                  </p>
                  <AsciiPhotoReveal
                    imageSrc={asciiImage}
                    imageAlt={`Colorful ASCII art portrait for ${data.recipientName}`}
                    accentHex={variant.accentHex}
                    label="Move cursor or drag finger across the glyphs to reveal the photo"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ───────── CHAPTER 4: Staggered Photo Gallery (if multiple photos) ───────── */}
        {data.photos.length > 1 && (
          <section className="relative py-16 sm:py-24 px-5 sm:px-10">
            <div className="max-w-5xl mx-auto space-y-10">
              <div className="text-center space-y-1.5">
                <p
                  className="text-[11px] tracking-[0.26em] uppercase"
                  style={{ color: variant.textMuted }}
                >
                  Captured moments
                </p>
                <h2
                  className="text-[clamp(1.9rem,6vw,3rem)] leading-tight"
                  style={{
                    fontFamily: theme.displayFont,
                    color: variant.accentHex,
                  }}
                >
                  Shared memories
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {data.photos.map((photo, index) => (
                  <motion.figure
                    key={photo.id}
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.65,
                      delay: (index % 3) * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`rounded-[16px] p-3 pb-5 shadow-[0_18px_46px_rgba(0,0,0,0.3)] transition-transform duration-500 hover:-translate-y-1 ${
                      index % 2 === 1 ? 'sm:translate-y-5' : ''
                    }`}
                    style={{
                      background: '#faf6ee',
                      border: `1px solid ${variant.accentHex}33`,
                    }}
                  >
                    <div className="aspect-[4/5] w-full rounded-[10px] overflow-hidden bg-neutral-200">
                      <img
                        src={photo.dataUrl}
                        alt={photo.caption || `Memory ${index + 1}`}
                        className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]"
                      />
                    </div>
                    {photo.caption && (
                      <figcaption
                        className="mt-3 px-1 text-center text-[13px] text-[#3d312a]"
                        style={{ fontFamily: theme.bodyFont }}
                      >
                        {photo.caption}
                      </figcaption>
                    )}
                  </motion.figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ───────── CHAPTER 5: Heavy-Stock Letterpress Letter ───────── */}
        <section className="relative py-20 sm:py-28 px-5 sm:px-8">
          <motion.article
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-w-2xl mx-auto rounded-[24px] p-7 sm:p-14 shadow-[0_28px_80px_rgba(0,0,0,0.38)] space-y-6"
            style={{
              background: paperBg,
              color: paperText,
              border: `1px solid ${variant.accentHex}4d`,
            }}
          >
            <ArtOrnamentFrame artStyle={artStyle} variant={variant} />

            <div className="relative z-10 text-center space-y-1">
              <p
                className="text-[11px] tracking-[0.26em] uppercase"
                style={{ color: paperMuted }}
              >
                {theme.isSolemn ? 'A note in memory' : 'The letter'}
              </p>
              <div
                className="w-10 h-[1px] mx-auto"
                style={{ background: variant.accentHex, opacity: 0.55 }}
              />
            </div>

            <div
              className="relative z-10 space-y-4 text-[16.5px] sm:text-[18.5px] leading-[1.82]"
              style={{ fontFamily: theme.bodyFont }}
            >
              {letterLines.map((paragraph, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{
                    duration: 0.55,
                    delay: Math.min(i * 0.08, 0.32),
                  }}
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>

            <blockquote
              className="relative z-10 pt-5 mt-5 text-center italic text-[15.5px] sm:text-[17px] leading-relaxed border-t"
              style={{
                borderColor: `${variant.accentHex}2e`,
                color: paperMuted,
                fontFamily: theme.bodyFont,
              }}
            >
              “{data.quote}”
            </blockquote>

            <div className="relative z-10 pt-4 text-center space-y-1">
              <p className="text-[13px]" style={{ color: paperMuted }}>
                {data.signOff}
              </p>
              <p
                className="text-[30px] sm:text-[36px] leading-tight"
                style={{
                  fontFamily: theme.displayFont,
                  color: variant.accentHex,
                }}
              >
                {data.senderName}
              </p>
            </div>
          </motion.article>
        </section>

        {/* ───────── CHAPTER 6: Three Tactile Flipping Wish Cards ───────── */}
        <section className="relative py-16 sm:py-24 px-5 sm:px-10">
          <div className="max-w-5xl mx-auto space-y-10">
            <div className="text-center space-y-1.5">
              <p
                className="text-[11px] tracking-[0.26em] uppercase"
                style={{ color: variant.textMuted }}
              >
                Tap each card to reveal
              </p>
              <h2
                className="text-[clamp(1.9rem,6vw,3.1rem)] leading-tight"
                style={{
                  fontFamily: theme.displayFont,
                  color: variant.accentHex,
                }}
              >
                {theme.isSolemn
                  ? 'Three quiet blessings'
                  : 'Three wishes for you'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {data.wishes.map((wish, idx) => {
                const flipped = flippedWishes[idx];
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      setFlippedWishes((prev) =>
                        prev.map((val, i) => (i === idx ? !val : val))
                      );
                    }}
                    className="perspective-card h-[230px] w-full text-left cursor-pointer focus:outline-none"
                    aria-label={`Wish ${idx + 1}: ${flipped ? wish.body : wish.title}`}
                  >
                    <div
                      className={`flip-card-inner w-full h-full ${flipped ? 'is-flipped' : ''}`}
                    >
                      <div
                        className="flip-card-face rounded-[22px] p-6 flex flex-col justify-between items-center text-center shadow-xl"
                        style={{
                          background: paperBg,
                          border: `1px solid ${variant.accentHex}4d`,
                          color: paperText,
                        }}
                      >
                        <span
                          className="text-[11px] tracking-[0.24em] uppercase"
                          style={{ color: variant.accentHex }}
                        >
                          0{idx + 1}
                        </span>
                        <span
                          className="text-[26px] leading-snug"
                          style={{
                            fontFamily: theme.displayFont,
                            color: paperText,
                          }}
                        >
                          {wish.title}
                        </span>
                        <span
                          className="text-[11px] tracking-[0.16em] uppercase"
                          style={{ color: paperMuted }}
                        >
                          Tap to open
                        </span>
                      </div>

                      <div
                        className="flip-card-face flip-card-back rounded-[22px] p-6 flex flex-col justify-center items-center text-center shadow-xl"
                        style={{
                          background: variant.accentHex,
                          color: isLight ? '#faf6ee' : '#18110c',
                        }}
                      >
                        <p
                          className="text-[15.5px] leading-relaxed"
                          style={{ fontFamily: theme.bodyFont }}
                        >
                          {wish.body}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ───────── CHAPTER 6.5: Interactive Games & Keepsake Rituals ───────── */}
        <section
          className="relative py-16 sm:py-24 px-5 sm:px-10"
          style={{
            background: isLight ? 'rgba(30,24,20,0.04)' : 'rgba(0,0,0,0.18)',
          }}
        >
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="text-center space-y-1.5">
              <p
                className="text-[11px] tracking-[0.26em] uppercase"
                style={{ color: variant.textMuted }}
              >
                {theme.isSolemn ? 'Quiet remembrance rituals' : 'Interactive moments'}
              </p>
              <h2
                className="text-[clamp(1.9rem,6vw,3rem)] leading-tight"
                style={{
                  fontFamily: theme.displayFont,
                  color: variant.accentHex,
                }}
              >
                {theme.isSolemn
                  ? 'Candlelight & sky lanterns'
                  : 'Play, light & send a wish'}
              </h2>
            </div>

            <InteractiveRituals
              occasion={data.occasion}
              variant={variant}
              recipientName={data.recipientName}
              senderName={data.senderName}
              isSolemn={theme.isSolemn}
              allowCelebration={theme.allowCelebration}
              displayFont={theme.displayFont}
            />
          </div>
        </section>

        {/* ───────── CHAPTER 7: Bespoke Interactive Finale ───────── */}
        <section
          className="relative py-20 sm:py-28 px-5 text-center pb-32"
          style={{ borderTop: `1px solid ${variant.accentHex}24` }}
        >
          <div className="max-w-xl mx-auto space-y-8">
            {data.occasion === 'memorial' ? (
              <div className="space-y-6">
                <div className="relative aspect-[3/4] max-w-[260px] mx-auto rounded-[22px] overflow-hidden shadow-2xl border border-[#d6c297]/35">
                  <img
                    src={PLATE_MEMORIAL}
                    alt="Quiet ivory beeswax candle on dark slate beside a white olive branch"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    style={{
                      filter: memorialCandleLit
                        ? 'brightness(1.12) contrast(1.04)'
                        : 'brightness(0.72) saturate(0.8)',
                      transition: 'filter 600ms ease',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 transition-opacity duration-700"
                    style={{
                      opacity: memorialCandleLit ? 1 : 0,
                      background:
                        'radial-gradient(circle at 50% 38%, rgba(255,214,132,0.28) 0%, transparent 56%)',
                    }}
                  />
                </div>
                <p
                  className="text-[15px] leading-relaxed max-w-[34ch] mx-auto"
                  style={{ color: variant.textMuted }}
                >
                  {memorialCandleLit
                    ? 'A quiet light burns in loving memory.'
                    : 'Tap below to light a candle in remembrance.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    setMemorialCandleLit((v) => !v);
                  }}
                  className="min-h-[48px] px-7 rounded-full text-[14px] font-medium cursor-pointer border transition-colors"
                  style={{
                    background: memorialCandleLit
                      ? 'rgba(214,194,151,0.18)'
                      : variant.accentHex,
                    color: memorialCandleLit ? variant.textPrimary : '#14171c',
                    borderColor: `${variant.accentHex}70`,
                  }}
                >
                  {memorialCandleLit ? 'Flame lit' : 'Light a candle'}
                </button>
              </div>
            ) : data.occasion === 'birthday' ? (
              <div className="space-y-6">
                <p
                  className="text-[11px] tracking-[0.26em] uppercase"
                  style={{ color: variant.textMuted }}
                >
                  Make a wish
                </p>
                <div className="flex items-end justify-center gap-7 py-4">
                  {candlesLit.map((lit, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleBlowCandle(i)}
                      aria-label={
                        lit ? `Blow out candle ${i + 1}` : `Candle ${i + 1} out`
                      }
                      className="flex flex-col items-center cursor-pointer active:scale-95 transition-transform"
                    >
                      <span
                        className={`w-4 h-7 rounded-full mb-1 transition-all duration-300 ${
                          lit ? 'candle-flame opacity-100' : 'opacity-0 scale-50'
                        }`}
                        style={{
                          background:
                            'radial-gradient(ellipse at 50% 70%, #fff7d4 0%, #f5b942 55%, transparent 90%)',
                        }}
                      />
                      <span
                        className="w-4 h-16 rounded-t-sm"
                        style={{
                          background: `linear-gradient(180deg, ${variant.accentSoftHex} 0%, ${variant.accentHex} 100%)`,
                        }}
                      />
                    </button>
                  ))}
                </div>
                <p className="text-[14px]" style={{ color: variant.textMuted }}>
                  {candlesLit.every((l) => !l)
                    ? `Every wish is sent for you, ${data.recipientName}.`
                    : 'Tap each candle to blow it out.'}
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-5">
                <ThemeArtMotif
                  occasion={data.occasion}
                  variant={variant}
                  festivalType={data.festivalType}
                  size={120}
                />
                {theme.allowCelebration && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(12);
                      confettiFiredRef.current = false;
                      fireCelebrationConfetti();
                    }}
                    className="min-h-[44px] px-5 rounded-full text-[13px] font-medium cursor-pointer border"
                    style={{
                      borderColor: `${variant.accentHex}55`,
                      color: variant.accentHex,
                    }}
                  >
                    Release golden sparkle
                  </button>
                )}
              </div>
            )}

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(12);
                  onSendOneBack();
                }}
                className="w-full sm:w-auto min-h-[52px] px-7 rounded-full text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
                style={{
                  background: variant.accentHex,
                  color: isLight ? '#faf6ee' : '#18110c',
                }}
              >
                <Send className="w-4 h-4" />
                {theme.isSolemn ? 'Create a tribute' : 'Send one back'}
              </button>

              <button
                type="button"
                onClick={() => {
                  scrollerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="min-h-[48px] px-6 rounded-full text-[13.5px] font-medium inline-flex items-center gap-2 cursor-pointer border"
                style={{
                  borderColor: `${variant.accentHex}44`,
                  color: variant.textPrimary,
                }}
              >
                <ArrowUp className="w-4 h-4" />
                Back to top
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Compact floating control bar */}
      <div className="fixed bottom-4 inset-x-0 z-40 flex justify-center px-3 pointer-events-none pb-safe">
        <div
          className="pointer-events-auto inline-flex items-center gap-2 p-1.5 pl-2 rounded-full shadow-[0_14px_38px_rgba(0,0,0,0.45)] max-w-full"
          style={{
            background: isLight
              ? 'rgba(250,245,236,0.94)'
              : 'rgba(14,10,13,0.92)',
            border: `1px solid ${variant.accentHex}42`,
          }}
        >
          <ArtStyleToggle
            value={artStyle}
            onChange={(next) => {
              triggerHaptic(8);
              setArtStyle(next);
            }}
            accentHex={variant.accentHex}
            isLight={isLight}
            compact
          />
          <button
            type="button"
            onClick={toggleAudio}
            aria-label={audioOn ? 'Mute ambient sound' : 'Play ambient sound'}
            className="min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center cursor-pointer transition-colors shrink-0"
            style={{
              background: audioOn
                ? variant.accentHex
                : isLight
                  ? 'rgba(0,0,0,0.08)'
                  : 'rgba(255,255,255,0.1)',
              color: audioOn
                ? isLight
                  ? '#fffaf4'
                  : '#18110c'
                : variant.textPrimary,
            }}
          >
            {audioOn ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
