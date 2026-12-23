import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { resolveThemeVariant, getThemeConfig } from '../themes';
import {
  HERO_MODERN,
  HERO_TRADITIONAL,
  OIL_PAINTING,
  PAPERCUT_GARDEN,
  PAPERCUT_LANDSCAPE,
  getEditorialPlate,
  getHeroPlate,
} from '../data/editorialPlates';
import { ScrubbedEnvelope } from './ScrubbedEnvelope';
import { ScratchRevealCard } from './ScratchRevealCard';
import { AsciiPhotoReveal } from './AsciiPhotoReveal';
import { BloomingFlorals } from './BloomingFlorals';
import { InteractiveRituals } from './InteractiveRituals';
import { ArtOrnamentFrame, ArtStyleToggle } from './ArtOrnamentFrame';
import { triggerHaptic } from '../lib/security';
import type { ArtStyleId, OccasionId } from '../types';

interface WelcomeScreenProps {
  artStyle: ArtStyleId;
  onChangeArtStyle: (next: ArtStyleId) => void;
  onStart: (presetOccasion?: OccasionId) => void;
}

const LOOKBOOK_ITEMS: Array<{
  occasion: OccasionId;
  title: string;
  subtitle: string;
}> = [
  {
    occasion: 'love',
    title: 'Love Letters',
    subtitle: 'Crimson silk, gold-leaf roses & private vows',
  },
  {
    occasion: 'wedding',
    title: 'Weddings',
    subtitle: 'Cotton rag, sage olive & champagne ribbon',
  },
  {
    occasion: 'festival',
    title: 'Festivals',
    subtitle: 'Brass diyas, midnight snow & glowing lanterns',
  },
  {
    occasion: 'memorial',
    title: 'Memorial',
    subtitle: 'Quiet candlelight & dark slate remembrance',
  },
  {
    occasion: 'birthday',
    title: 'Birthday',
    subtitle: 'Royal plum silk & interactive wish candles',
  },
  {
    occasion: 'anniversary',
    title: 'Anniversary',
    subtitle: 'Emerald shadow, milestones & heirloom gold',
  },
];

const EDITION_CARDS: Array<{
  id: ArtStyleId;
  title: string;
  subtitle: string;
  src: string;
  alt: string;
  font: string;
}> = [
  {
    id: 'traditional',
    title: 'Traditional Atelier',
    subtitle: 'Velvet, wax seals, brass filigree & calligraphic scripts.',
    src: HERO_TRADITIONAL,
    alt: 'Burgundy velvet stationery with wax seal and pressed gold-leaf roses',
    font: "'Cormorant Garamond', Georgia, serif",
  },
  {
    id: 'paper_art',
    title: 'Paper-Cut Relief',
    subtitle: 'Multi-layered cotton paper arches with blooming shadow-box florals.',
    src: PAPERCUT_GARDEN,
    alt: 'Multi-layered hand-cut paper botanical garden diorama',
    font: "'Fraunces', Georgia, serif",
  },
  {
    id: 'oil_painting',
    title: 'Old Oil Painting',
    subtitle: 'Classical chiaroscuro still-life florals, brushwork & gilded frames.',
    src: OIL_PAINTING,
    alt: 'Dutch Golden Age oil painting still life of roses and candlelight',
    font: "'Playfair Display', Georgia, serif",
  },
  {
    id: 'modern',
    title: 'Modern Gallery',
    subtitle: 'Obsidian plinths, travertine stone, crop marks & wide Didone type.',
    src: HERO_MODERN,
    alt: 'Modern architectural still life in obsidian, travertine, and brushed gold',
    font: "'Italiana', Georgia, serif",
  },
];

export function WelcomeScreen({
  artStyle,
  onChangeArtStyle,
  onStart,
}: WelcomeScreenProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const envelopeSectionRef = useRef<HTMLElement | null>(null);
  const atelierSectionRef = useRef<HTMLElement | null>(null);
  const lookbookSectionRef = useRef<HTMLElement | null>(null);

  // Page-wide smooth progress bar (ZERO React re-renders)
  const { scrollYProgress } = useScroll({ container: scrollContainerRef });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 28,
    restDelta: 0.001,
  });

  // Hero parallax (pure GPU transform)
  const { scrollYProgress: heroScroll } = useScroll({
    container: scrollContainerRef,
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const heroImgY = useTransform(heroScroll, [0, 1], ['0%', '16%']);
  const heroImgScale = useTransform(heroScroll, [0, 1], [1.0, 1.09]);
  const heroTextY = useTransform(heroScroll, [0, 1], ['0%', '-10%']);
  const heroTextOpacity = useTransform(heroScroll, [0, 0.72], [1, 0]);

  // Scrubbed envelope unboxing choreography
  const { scrollYProgress: envelopeScroll } = useScroll({
    container: scrollContainerRef,
    target: envelopeSectionRef,
    offset: ['start 72%', 'end 52%'],
  });
  const smoothEnvelope = useSpring(envelopeScroll, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const heroPlate = getHeroPlate(artStyle);
  const sampleVariant = resolveThemeVariant('love', 0);
  const sampleTheme = getThemeConfig('love');

  const pageBg =
    artStyle === 'modern'
      ? '#0b0c10'
      : artStyle === 'paper_art'
        ? '#121814'
        : artStyle === 'oil_painting'
          ? '#120d09'
          : '#10080c';
  const accentHex = '#e6c27a';

  return (
    <div
      className="relative w-full h-dvh-safe overflow-hidden"
      style={{ background: pageBg }}
    >
      {/* Top 3-zone fixed header */}
      <header
        className="fixed top-0 inset-x-0 z-40 h-16 px-3 sm:px-7 flex items-center justify-between gap-2"
        style={{
          background:
            'linear-gradient(180deg, rgba(12,9,10,0.92) 0%, rgba(12,9,10,0.62) 100%)',
          borderBottom: '1px solid rgba(230,194,122,0.14)',
        }}
      >
        <span
          className="text-[14px] sm:text-[17px] tracking-[0.24em] uppercase text-[#f0d8a2] whitespace-nowrap shrink-0"
          style={{ fontFamily: "'Cinzel', Georgia, serif" }}
        >
          Velora
        </span>

        <ArtStyleToggle
          value={artStyle}
          onChange={(next) => {
            triggerHaptic(8);
            onChangeArtStyle(next);
          }}
          accentHex={accentHex}
          compact
        />

        <button
          type="button"
          onClick={() => {
            triggerHaptic(12);
            onStart();
          }}
          className="hidden md:inline-flex items-center justify-center min-h-[40px] px-5 rounded-full gold-foil-bg text-[#190c12] text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition-transform"
        >
          Create a greeting
        </button>
      </header>

      {/* Hairline progress indicator bound directly to MotionValue */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="fixed top-0 inset-x-0 h-[2px] z-50 gold-foil-bg will-change-transform"
      />

      {/* Scroll-blooming paper-cut botanical blossoms framing corners */}
      <BloomingFlorals
        progress={smoothProgress}
        occasion={artStyle === 'paper_art' ? 'wedding' : 'love'}
        accentHex={accentHex}
      />

      {/* Native smooth scroll container */}
      <div
        ref={scrollContainerRef}
        className="relative z-10 w-full h-full overflow-y-auto overflow-x-hidden velora-scroll scroll-smooth"
      >
        {/* ───────── CHAPTER 1: Full-Bleed Quad-Edition Hero ───────── */}
        <section
          ref={heroSectionRef}
          className="relative min-h-[100dvh] w-full flex flex-col justify-end overflow-hidden px-5 sm:px-10 pt-24 pb-12 sm:pb-16"
        >
          <motion.div
            style={{ y: heroImgY, scale: heroImgScale }}
            className="absolute inset-0 z-0 will-change-transform"
          >
            <img
              src={HERO_TRADITIONAL}
              alt="Traditional burgundy velvet stationery with wax seal"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
              style={{ opacity: artStyle === 'traditional' ? 1 : 0 }}
            />
            <img
              src={PAPERCUT_LANDSCAPE}
              alt="Layered paper-cut floral relief diorama"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
              style={{ opacity: artStyle === 'paper_art' ? 1 : 0 }}
            />
            <img
              src={OIL_PAINTING}
              alt="Classical old master oil painting floral still life"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
              style={{
                opacity: artStyle === 'oil_painting' ? 1 : 0,
                objectPosition: 'center 32%',
              }}
            />
            <img
              src={HERO_MODERN}
              alt="Modern obsidian plinth, travertine, and brushed gold"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
              style={{ opacity: artStyle === 'modern' ? 1 : 0 }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 transition-opacity duration-700"
              style={{ background: heroPlate.tintOverlay }}
            />
          </motion.div>

          <motion.div
            style={{ y: heroTextY, opacity: heroTextOpacity }}
            className="relative z-10 max-w-4xl mx-auto w-full text-center space-y-6 will-change-transform"
          >
            <p className="text-[11px] sm:text-xs tracking-[0.28em] uppercase text-[#efd9a6]/90">
              {heroPlate.editionLabel}
            </p>

            <h1
              className="text-[clamp(2.9rem,10.5vw,7rem)] leading-[0.95] tracking-[0.02em] gold-foil px-1"
              style={{
                fontFamily:
                  artStyle === 'modern'
                    ? "'Italiana', Georgia, serif"
                    : artStyle === 'paper_art'
                      ? "'Fraunces', Georgia, serif"
                      : artStyle === 'oil_painting'
                        ? "'Playfair Display', Georgia, serif"
                        : "'Cormorant Garamond', Georgia, serif",
                fontWeight: artStyle === 'modern' ? 400 : 600,
              }}
            >
              Living stationery, crafted like fine art.
            </h1>

            <p className="text-[15px] sm:text-[17px] leading-relaxed text-[#f6eee2]/88 max-w-[48ch] mx-auto">
              Scroll-blooming florals, scratch-to-unveil foil photos, colorful
              ASCII hover portraits, old master oils, and hand-cut paper relief—
              personalized from two names alone.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(14);
                  onStart();
                }}
                className="w-full sm:w-auto min-h-[54px] px-9 rounded-full gold-foil-bg text-[#190c12] text-[15px] font-semibold tracking-[0.02em] shadow-[0_18px_46px_rgba(0,0,0,0.45)] active:scale-[0.98] transition-transform cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                Create a greeting
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  atelierSectionRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  });
                }}
                className="min-h-[48px] px-6 rounded-full text-[13.5px] font-medium text-[#f4e8d4] cursor-pointer inline-flex items-center gap-2 border border-[#e6c27a]/40 bg-black/35 hover:bg-black/50 transition-colors whitespace-nowrap"
              >
                Try interactive art
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </section>

        {/* ───────── CHAPTER 2: Scroll-Scrubbed 3D Envelope Unboxing ───────── */}
        <section
          ref={envelopeSectionRef}
          className="relative min-h-[155dvh] w-full"
          style={{
            background: `linear-gradient(180deg, ${pageBg} 0%, rgba(28,16,20,0.96) 50%, ${pageBg} 100%)`,
          }}
        >
          <div className="sticky top-0 h-[100dvh] flex flex-col items-center justify-center px-5 sm:px-10 pt-20 pb-12 overflow-hidden">
            <div className="text-center space-y-2 mb-12 sm:mb-16 max-w-xl">
              <p className="text-[11px] tracking-[0.26em] uppercase text-[#e6c27a]/85">
                Paperless unboxing
              </p>
              <h2
                className="text-[clamp(2rem,6.5vw,3.5rem)] leading-[1.04] text-[#faf3e6]"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                Scroll to break the seal
              </h2>
              <p className="text-[13.5px] sm:text-[15px] text-[#f4e8d4]/72 max-w-[40ch] mx-auto">
                Watch blossoms open in the corners while the envelope lifts its
                flap and slides out a letterpress keepsake card.
              </p>
            </div>

            <div className="w-full flex items-center justify-center pt-6">
              <ScrubbedEnvelope
                progress={smoothEnvelope}
                artStyle={artStyle}
                variant={sampleVariant}
                displayFont={sampleTheme.displayFont}
                recipientName="Elena"
                senderName="Julian"
                headline="For every quiet morning and bright season we share."
                onSealTap={() => {
                  triggerHaptic(10);
                  atelierSectionRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  });
                }}
              />
            </div>

            <p className="mt-12 text-[11px] tracking-[0.22em] uppercase text-[#e6c27a]/65 inline-flex items-center gap-2">
              <ArrowDown className="w-3.5 h-3.5" />
              Scroll to play with foil scratch &amp; ASCII art
            </p>
          </div>
        </section>

        {/* ───────── CHAPTER 3: Interactive Scratch Foil & Colorful ASCII Hover Studio ───────── */}
        <section
          ref={atelierSectionRef}
          className="relative py-20 sm:py-28 px-5 sm:px-10"
          style={{
            background: '#0d0b0d',
            borderTop: '1px solid rgba(230,194,122,0.14)',
          }}
        >
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-2.5">
              <p className="text-[11px] tracking-[0.26em] uppercase text-[#e6c27a]/85">
                Interactive craft included in every greeting
              </p>
              <h2
                className="text-[clamp(2rem,6vw,3.4rem)] leading-[1.04] text-[#faf3e6]"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                Scratch gold foil &amp; decode living ASCII art
              </h2>
              <p className="text-[14px] sm:text-[15.5px] text-[#f4e8d4]/74 max-w-[46ch] mx-auto">
                Your recipients can scratch open metallic foil to unveil hidden
                paintings and photos, or sweep across colorful code-glyph art to
                reveal each portrait underneath.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-8 items-start">
              {/* Interactive Demo 1: Scratch-to-reveal Oil Painting */}
              <div className="space-y-4 text-center">
                <div className="space-y-1">
                  <p className="text-[11px] tracking-[0.22em] uppercase text-[#e6c27a]/80">
                    Old master oil painting
                  </p>
                  <h3
                    className="text-[28px] leading-none text-[#faf3e6]"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  >
                    Scratch to unveil
                  </h3>
                </div>
                <ScratchRevealCard
                  imageSrc={OIL_PAINTING}
                  imageAlt="Classical old master oil painting of crimson roses and candlelight"
                  title="Rub gently"
                  caption="Dutch Golden Age floral still life with museum craquelure."
                  foilColor="gold"
                />
              </div>

              {/* Interactive Demo 2: Colorful ASCII Hover Game */}
              <div className="space-y-4 text-center">
                <div className="space-y-1">
                  <p className="text-[11px] tracking-[0.22em] uppercase text-[#e6c27a]/80">
                    Paper-cut diorama
                  </p>
                  <h3
                    className="text-[28px] leading-none text-[#faf3e6]"
                    style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                  >
                    Colorful ASCII hover
                  </h3>
                </div>
                <AsciiPhotoReveal
                  imageSrc={PAPERCUT_GARDEN}
                  imageAlt="Hand-cut layered paper art botanical garden diorama"
                  accentHex="#e6c27a"
                  label="Move cursor or drag finger across the glyphs to reveal the paper art"
                />
              </div>
            </div>

            {/* Interactive Games & Keepsake Rituals */}
            <div className="pt-8 border-t border-[#e6c27a]/16 space-y-6">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <p className="text-[11px] tracking-[0.26em] uppercase text-[#e6c27a]/85">
                  Riveting mini-games &amp; rituals
                </p>
                <h3
                  className="text-[clamp(1.75rem,5vw,2.75rem)] leading-[1.05] text-[#faf3e6]"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  Hit sorry, light candles &amp; release wishes
                </h3>
                <p className="text-[13.5px] sm:text-[14.5px] text-[#f4e8d4]/72 max-w-[44ch] mx-auto">
                  Every greeting includes playful interactive moments—try the
                  dodging sorry button, warm five flickering candles, release
                  floating lanterns, punch gold-foil promises, and bloom a
                  secret garden.
                </p>
              </div>
              <InteractiveRituals
                occasion="love"
                variant={sampleVariant}
                recipientName="Elena"
                senderName="Julian"
                allowCelebration
                displayFont="'Cormorant Garamond', Georgia, serif"
              />
            </div>
          </div>
        </section>

        {/* ───────── CHAPTER 4: Four Art Editions Switcher Gallery ───────── */}
        <section
          className="py-20 sm:py-28 px-5 sm:px-10"
          style={{
            background: pageBg,
            borderTop: '1px solid rgba(230,194,122,0.14)',
          }}
        >
          <div className="max-w-6xl mx-auto space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2.5">
              <p className="text-[11px] tracking-[0.26em] uppercase text-[#e6c27a]/85">
                Four art editions
              </p>
              <h2
                className="text-[clamp(2rem,6vw,3.3rem)] leading-[1.04] text-[#faf3e6]"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                Choose the soul of your card
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
              {EDITION_CARDS.map((card) => {
                const active = artStyle === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      onChangeArtStyle(card.id);
                    }}
                    className="group relative rounded-[22px] overflow-hidden min-h-[340px] flex flex-col justify-end p-5 text-left border cursor-pointer transition-transform duration-300 hover:-translate-y-1"
                    style={{
                      borderColor: active
                        ? '#e6c27a'
                        : 'rgba(230,194,122,0.22)',
                    }}
                  >
                    <img
                      src={card.src}
                      alt={card.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/40 to-transparent"
                    />
                    <div className="relative z-10 space-y-2">
                      <span
                        className="text-[10.5px] tracking-[0.22em] uppercase"
                        style={{ color: active ? '#f3d48f' : 'rgba(246,238,226,0.7)' }}
                      >
                        {active ? 'Selected edition' : 'Tap to preview'}
                      </span>
                      <h3
                        className="text-[26px] leading-tight text-[#faf3e6]"
                        style={{ fontFamily: card.font }}
                      >
                        {card.title}
                      </h3>
                      <p className="text-[12.5px] leading-snug text-[#f4e8d4]/82">
                        {card.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ───────── CHAPTER 5: Curated Occasions Lookbook ───────── */}
        <section
          ref={lookbookSectionRef}
          className="relative py-20 sm:py-28 px-5 sm:px-10 overflow-hidden"
          style={{
            background: '#0f0a0c',
            borderTop: '1px solid rgba(230,194,122,0.14)',
          }}
        >
          <div className="max-w-6xl mx-auto space-y-10 sm:space-y-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#e6c27a]/18 pb-6">
              <div className="space-y-2">
                <p className="text-[11px] tracking-[0.26em] uppercase text-[#e6c27a]/85">
                  Twelve bespoke themes
                </p>
                <h2
                  className="text-[clamp(2rem,6vw,3.4rem)] leading-[1.02] text-[#faf3e6]"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  Tap an occasion to begin
                </h2>
              </div>
              <p className="text-[13.5px] sm:text-[14.5px] text-[#f4e8d4]/72 max-w-[36ch]">
                Every theme adapts its paper blooms, original writing, foil
                color, and pacing—including quiet, solemn memorial tributes.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {LOOKBOOK_ITEMS.map((item) => {
                const plate = getEditorialPlate(item.occasion, artStyle);
                const theme = getThemeConfig(item.occasion);
                const variant = resolveThemeVariant(item.occasion, 0);
                return (
                  <button
                    key={item.occasion}
                    type="button"
                    onClick={() => {
                      triggerHaptic(12);
                      onStart(item.occasion);
                    }}
                    className="group relative aspect-[3/4] rounded-[22px] overflow-hidden text-left cursor-pointer border border-[#e6c27a]/22 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c27a]"
                    style={{ background: variant.backgroundCss }}
                  >
                    <img
                      src={plate.src}
                      alt={plate.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      style={{ objectPosition: plate.objectPosition }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{ background: plate.tintOverlay }}
                    />
                    <ArtOrnamentFrame
                      artStyle={artStyle}
                      variant={{
                        ...variant,
                        accentHex: '#ecd298',
                        accentSoftHex: '#f6ead0',
                      }}
                    />

                    <div className="relative z-10 h-full p-6 flex flex-col justify-between">
                      <span className="text-[11px] tracking-[0.22em] uppercase text-[#f4e4bf]/90">
                        {plate.editionLabel}
                      </span>

                      <div className="space-y-1.5">
                        <h3
                          className="text-[32px] leading-none text-[#faf3e6]"
                          style={{ fontFamily: theme.displayFont }}
                        >
                          {item.title}
                        </h3>
                        <p className="text-[13px] leading-snug text-[#f2e8da]/85 max-w-[26ch]">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ───────── CHAPTER 6: Final CTA Band ───────── */}
        <section
          className="py-24 px-5 text-center space-y-6 pb-safe"
          style={{
            background:
              'radial-gradient(circle at 50% 0%, #2f121e 0%, #0d0609 78%)',
          }}
        >
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#e6c27a]/85">
            Ready in under a minute
          </p>
          <h2
            className="text-[clamp(2.2rem,7vw,4rem)] leading-[1.02] gold-foil max-w-2xl mx-auto"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Enter two names. Send something unforgettable.
          </h2>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(14);
                onStart();
              }}
              className="min-h-[56px] px-10 rounded-full gold-foil-bg text-[#190c12] text-[15.5px] font-semibold tracking-[0.02em] shadow-[0_18px_46px_rgba(0,0,0,0.45)] active:scale-[0.98] transition-transform cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
            >
              Create a greeting
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
