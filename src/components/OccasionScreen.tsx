import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Keyboard } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper';
import 'swiper/css';
import 'swiper/css/effect-coverflow';

import { ALL_THEMES, getThemeConfig, resolveThemeVariant } from '../themes';
import { ThemeBackdrop } from './ThemeBackdrop';
import { ThemeArtMotif } from './ThemeArtMotif';
import { ArtOrnamentFrame, ArtStyleToggle } from './ArtOrnamentFrame';
import { getEditorialPlate } from '../data/editorialPlates';
import { triggerHaptic } from '../lib/security';
import type { ArtStyleId, CustomPaletteId, CustomParticleId, FestivalType, OccasionId } from '../types';

interface OccasionScreenProps {
  selectedOccasion: OccasionId;
  artStyle: ArtStyleId;
  festivalType: FestivalType;
  customPalette: CustomPaletteId;
  customParticle: CustomParticleId;
  onSelectOccasion: (occ: OccasionId) => void;
  onSelectArtStyle: (style: ArtStyleId) => void;
  onSelectFestival: (fest: FestivalType) => void;
  onSelectCustomPalette: (pal: CustomPaletteId) => void;
  onSelectCustomParticle: (part: CustomParticleId) => void;
  onBack: () => void;
  onContinue: () => void;
}

const FESTIVALS: Array<{ id: FestivalType; label: string }> = [
  { id: 'christmas', label: 'Christmas' },
  { id: 'new_year', label: 'New Year' },
  { id: 'diwali', label: 'Diwali' },
  { id: 'eid', label: 'Eid' },
];

const CUSTOM_PALETTES: Array<{ id: CustomPaletteId; label: string; swatch: string }> = [
  { id: 'obsidian_gold', label: 'Obsidian', swatch: 'linear-gradient(135deg,#2a241d,#e6c37a)' },
  { id: 'twilight_pearl', label: 'Twilight', swatch: 'linear-gradient(135deg,#352e52,#f1d9be)' },
  { id: 'emerald_ivory', label: 'Emerald', swatch: 'linear-gradient(135deg,#184738,#f4efe4)' },
  { id: 'burgundy_rose', label: 'Burgundy', swatch: 'linear-gradient(135deg,#5a1c30,#f2c89c)' },
];

const CUSTOM_PARTICLES: Array<{ id: CustomParticleId; label: string }> = [
  { id: 'gold_dust', label: 'Gold dust' },
  { id: 'petals', label: 'Petals' },
  { id: 'stars', label: 'Stars' },
  { id: 'lanterns', label: 'Lanterns' },
];

export function OccasionScreen({
  selectedOccasion,
  artStyle,
  festivalType,
  customPalette,
  customParticle,
  onSelectOccasion,
  onSelectArtStyle,
  onSelectFestival,
  onSelectCustomPalette,
  onSelectCustomParticle,
  onBack,
  onContinue,
}: OccasionScreenProps) {
  const swiperRef = useRef<SwiperInstance | null>(null);
  const initialIndex = Math.max(0, ALL_THEMES.findIndex((t) => t.id === selectedOccasion));
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  const activeTheme = ALL_THEMES[activeIndex] ?? getThemeConfig(selectedOccasion);
  const activeVariant = resolveThemeVariant(
    activeTheme.id,
    0,
    festivalType,
    customPalette
  );

  // Arrow-key navigation on desktop
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') swiperRef.current?.slideNext();
      if (e.key === 'ArrowLeft') swiperRef.current?.slidePrev();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const isLight = Boolean(activeVariant.isLightSurface);

  return (
    <div className="relative flex-1 flex flex-col overflow-hidden pt-safe pb-safe">
      <ThemeBackdrop
        occasion={activeTheme.id}
        variant={activeVariant}
        festivalType={festivalType}
        customParticle={customParticle}
        subtle
      />

      {/* Top compact header */}
      <div className="relative z-20 flex items-center justify-between px-4 h-12 shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to welcome"
          className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-full active:scale-95 transition-transform cursor-pointer"
          style={{ color: activeVariant.textPrimary }}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <span
          className="text-xs tracking-[0.22em] uppercase"
          style={{ color: activeVariant.textMuted }}
        >
          Choose an occasion
        </span>
        <div className="w-[48px] flex items-center justify-end pr-2 text-xs tabular-nums" style={{ color: activeVariant.textMuted }}>
          {activeIndex + 1}/{ALL_THEMES.length}
        </div>
      </div>

      {/* 3D Swipeable Card Carousel */}
      <div className="relative z-20 flex-1 flex flex-col justify-center min-h-0 overflow-hidden py-2">
        <div className="w-full overflow-hidden py-3">
          <Swiper
            modules={[EffectCoverflow, Keyboard]}
            effect="coverflow"
            grabCursor
            centeredSlides
            slidesPerView={1.36}
            initialSlide={initialIndex}
            keyboard={{ enabled: true }}
            coverflowEffect={{
              rotate: 18,
              stretch: 0,
              depth: 130,
              modifier: 1,
              slideShadows: false,
            }}
            onSwiper={(sw) => {
              swiperRef.current = sw;
            }}
            onSlideChange={(sw) => {
              const idx = sw.activeIndex;
              setActiveIndex(idx);
              const nextTheme = ALL_THEMES[idx];
              if (nextTheme) {
                triggerHaptic(8);
                onSelectOccasion(nextTheme.id);
              }
            }}
            className="w-full"
          >
            {ALL_THEMES.map((theme) => {
              const v = resolveThemeVariant(theme.id, 0, festivalType, customPalette);
              const plate = getEditorialPlate(theme.id, artStyle, festivalType);
              return (
                <SwiperSlide key={theme.id} className="pb-2">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      const idx = ALL_THEMES.findIndex((t) => t.id === theme.id);
                      if (idx !== activeIndex) {
                        swiperRef.current?.slideTo(idx);
                      } else {
                        onContinue();
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onContinue();
                      }
                    }}
                    className="relative rounded-[28px] overflow-hidden flex flex-col items-center justify-between text-center p-6 h-[356px] shadow-[0_24px_60px_rgba(0,0,0,0.34)] transition-transform active:scale-[0.99] cursor-pointer"
                    style={{
                      background: v.backgroundCss,
                      border: `1px solid ${v.accentHex}4d`,
                    }}
                  >
                    <img
                      src={plate.src}
                      alt={plate.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55"
                      style={{ objectPosition: plate.objectPosition }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{ background: plate.tintOverlay }}
                    />
                    <ArtOrnamentFrame artStyle={artStyle} variant={{ ...v, accentHex: '#efd49a', accentSoftHex: '#f6ead0' }} />

                    <div className="relative z-10 text-xs tracking-[0.2em] uppercase text-[#f6ead0]/90">
                      {theme.shortTag}
                    </div>

                    <div className="relative z-10 flex items-center justify-center my-2 opacity-90">
                      <ThemeArtMotif
                        occasion={theme.id}
                        variant={{ ...v, accentHex: '#efd49a', accentSoftHex: '#f6ead0' }}
                        festivalType={festivalType}
                        size={104}
                      />
                    </div>

                    <div className="relative z-10 space-y-1.5">
                      <h2
                        className="text-[36px] leading-none text-[#faf3e6]"
                        style={{
                          fontFamily: theme.displayFont,
                        }}
                      >
                        {theme.label}
                      </h2>
                      <p className="text-[12.5px] leading-snug max-w-[215px] mx-auto text-[#f4eadb]/86">
                        {theme.description}
                      </p>
                    </div>
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>

        {/* Sub-options strictly when Festival or Custom is selected */}
        <div className="px-5 mt-1 min-h-[76px] flex flex-col justify-center">
          {activeTheme.id === 'festival' ? (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {FESTIVALS.map((fest) => {
                const active = fest.id === festivalType;
                return (
                  <button
                    key={fest.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      onSelectFestival(fest.id);
                    }}
                    className="min-h-[40px] px-4 rounded-full text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap"
                    style={{
                      background: active ? activeVariant.accentHex : 'rgba(255,255,255,0.1)',
                      color: active ? '#18120e' : activeVariant.textPrimary,
                      border: `1px solid ${active ? activeVariant.accentHex : 'rgba(255,255,255,0.2)'}`,
                    }}
                  >
                    {fest.label}
                  </button>
                );
              })}
            </div>
          ) : activeTheme.id === 'custom' ? (
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2">
                {CUSTOM_PALETTES.map((pal) => {
                  const active = pal.id === customPalette;
                  return (
                    <button
                      key={pal.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic(8);
                        onSelectCustomPalette(pal.id);
                      }}
                      aria-label={pal.label}
                      className="min-w-[44px] min-h-[44px] rounded-full p-1 transition-transform active:scale-95 cursor-pointer"
                      style={{
                        border: active
                          ? `2px solid ${activeVariant.accentHex}`
                          : '2px solid rgba(255,255,255,0.22)',
                      }}
                    >
                      <span
                        className="block w-full h-full rounded-full"
                        style={{ background: pal.swatch }}
                      />
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {CUSTOM_PARTICLES.map((part) => {
                  const active = part.id === customParticle;
                  return (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic(6);
                        onSelectCustomParticle(part.id);
                      }}
                      className="min-h-[34px] px-3 rounded-full text-[12px] font-medium cursor-pointer whitespace-nowrap"
                      style={{
                        background: active ? activeVariant.accentHex : 'rgba(255,255,255,0.09)',
                        color: active
                          ? isLight
                            ? '#ffffff'
                            : '#17110d'
                          : activeVariant.textPrimary,
                      }}
                    >
                      {part.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => swiperRef.current?.slidePrev()}
                aria-label="Previous theme"
                className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center cursor-pointer transition-opacity active:opacity-70"
                style={{
                  background: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)',
                  color: activeVariant.textPrimary,
                }}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-xs tracking-wide" style={{ color: activeVariant.textMuted }}>
                Swipe to preview themes
              </span>
              <button
                type="button"
                onClick={() => swiperRef.current?.slideNext()}
                aria-label="Next theme"
                className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center cursor-pointer transition-opacity active:opacity-70"
                style={{
                  background: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)',
                  color: activeVariant.textPrimary,
                }}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Art edition toggle + bottom CTA in thumb zone */}
      <div className="relative z-20 px-6 pb-3 shrink-0 space-y-2.5">
        <div className="flex justify-center">
          <ArtStyleToggle
            value={artStyle}
            onChange={(next) => {
              triggerHaptic(8);
              onSelectArtStyle(next);
            }}
            accentHex={activeVariant.accentHex}
            isLight={isLight}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            triggerHaptic(14);
            onContinue();
          }}
          className="w-full min-h-[54px] rounded-full text-[15px] font-semibold tracking-[0.03em] shadow-lg active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap"
          style={{
            background: activeVariant.accentHex,
            color: isLight ? '#fdfaf5' : '#18110c',
          }}
        >
          Continue with {activeTheme.label}
        </button>
      </div>
    </div>
  );
}
