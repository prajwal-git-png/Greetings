import { useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronUp, ImagePlus, X } from 'lucide-react';
import { getThemeConfig, resolveThemeVariant } from '../themes';
import { ThemeBackdrop } from './ThemeBackdrop';
import { processUploadedImage, triggerHaptic, type ProcessedPhoto } from '../lib/security';
import type { CustomPaletteId, CustomParticleId, FestivalType, OccasionId, ToneId } from '../types';

interface DetailsScreenProps {
  occasion: OccasionId;
  festivalType: FestivalType;
  customPalette: CustomPaletteId;
  customParticle: CustomParticleId;
  recipientName: string;
  senderName: string;
  memory: string;
  relationship: string;
  tone: ToneId;
  ageOrYears: string;
  photos: ProcessedPhoto[];
  onChange: (patch: Partial<{
    recipientName: string;
    senderName: string;
    memory: string;
    relationship: string;
    tone: ToneId;
    ageOrYears: string;
    photos: ProcessedPhoto[];
  }>) => void;
  onBack: () => void;
  onCompose: () => void;
}

const TONES: Array<{ id: ToneId; label: string }> = [
  { id: 'heartfelt', label: 'Heartfelt' },
  { id: 'playful', label: 'Playful' },
  { id: 'poetic', label: 'Poetic' },
  { id: 'formal', label: 'Formal' },
];

export function DetailsScreen({
  occasion,
  festivalType,
  customPalette,
  customParticle,
  recipientName,
  senderName,
  memory,
  relationship,
  tone,
  ageOrYears,
  photos,
  onChange,
  onBack,
  onCompose,
}: DetailsScreenProps) {
  const theme = getThemeConfig(occasion);
  const variant = resolveThemeVariant(occasion, 0, festivalType, customPalette);
  const isLight = Boolean(variant.isLightSurface);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [showOptional, setShowOptional] = useState(
    Boolean(memory || relationship || ageOrYears || photos.length > 0)
  );
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [processingPhoto, setProcessingPhoto] = useState(false);

  const availableTones = theme.isSolemn
    ? TONES.filter((t) => t.id !== 'playful')
    : TONES;

  const canSubmit = recipientName.trim().length > 0 && senderName.trim().length > 0;

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setPhotoError(null);
    setProcessingPhoto(true);
    try {
      const remaining = Math.max(0, 6 - photos.length);
      const picked = Array.from(files).slice(0, remaining);
      const next: ProcessedPhoto[] = [];
      for (const file of picked) {
        const processed = await processUploadedImage(file);
        next.push(processed);
      }
      onChange({ photos: [...photos, ...next].slice(0, 6) });
      triggerHaptic(10);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Could not add that photo.');
    } finally {
      setProcessingPhoto(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const inputStyle = {
    background: isLight ? 'rgba(255,255,255,0.68)' : 'rgba(255,255,255,0.08)',
    border: `1px solid ${isLight ? 'rgba(30,25,22,0.16)' : 'rgba(255,244,224,0.2)'}`,
    color: variant.textPrimary,
  };

  return (
    <div className="relative flex-1 flex flex-col overflow-hidden pt-safe pb-safe">
      <ThemeBackdrop
        occasion={occasion}
        variant={variant}
        festivalType={festivalType}
        customParticle={customParticle}
        subtle
      />

      {/* Compact top bar */}
      <div className="relative z-20 flex items-center justify-between px-4 h-12 shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to occasions"
          className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-full active:scale-95 cursor-pointer"
          style={{ color: variant.textPrimary }}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <span className="text-xs tracking-[0.2em] uppercase" style={{ color: variant.textMuted }}>
          {theme.label}
        </span>
        <div className="w-[48px]" />
      </div>

      {/* Scrollable form */}
      <form
        className="relative z-20 flex-1 overflow-y-auto velora-scroll px-6 pt-2 pb-6 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (canSubmit) {
            triggerHaptic(14);
            onCompose();
          }
        }}
      >
        <div className="space-y-1.5">
          <h1
            className="text-[36px] leading-[1.08]"
            style={{ fontFamily: theme.displayFont, color: variant.accentHex }}
          >
            Just two names
          </h1>
          <p className="text-[14px]" style={{ color: variant.textMuted }}>
            Everything else is optional—we’ll compose the words, wishes, and motion for you.
          </p>
        </div>

        {/* Required fields */}
        <div className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-[13px] font-medium" style={{ color: variant.textPrimary }}>
              Who is this for?
            </span>
            <input
              type="text"
              required
              maxLength={60}
              value={recipientName}
              onChange={(e) => onChange({ recipientName: e.target.value })}
              placeholder="Recipient’s name"
              className="w-full min-h-[52px] rounded-2xl px-4 text-[16px] outline-none focus:ring-2"
              style={inputStyle}
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-[13px] font-medium" style={{ color: variant.textPrimary }}>
              Who is it from?
            </span>
            <input
              type="text"
              required
              maxLength={60}
              value={senderName}
              onChange={(e) => onChange({ senderName: e.target.value })}
              placeholder="Your name"
              className="w-full min-h-[52px] rounded-2xl px-4 text-[16px] outline-none focus:ring-2"
              style={inputStyle}
            />
          </label>
        </div>

        {/* Optional details drawer toggle */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(6);
              setShowOptional((v) => !v);
            }}
            className="w-full min-h-[48px] px-4 rounded-2xl flex items-center justify-between text-[14px] font-medium cursor-pointer"
            style={{
              background: isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.06)',
              color: variant.textPrimary,
              border: `1px solid ${isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)'}`,
            }}
          >
            <span>Add photos, memory, or tone (optional)</span>
            {showOptional ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showOptional && (
            <div className="mt-4 space-y-5">
              {/* Memory line */}
              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium" style={{ color: variant.textPrimary }}>
                  One memory or personal note
                </span>
                <textarea
                  rows={2}
                  maxLength={320}
                  value={memory}
                  onChange={(e) => onChange({ memory: e.target.value })}
                  placeholder={
                    theme.isSolemn
                      ? 'A quiet moment or trait you wish to honor…'
                      : 'That rainy coffee shop in October…'
                  }
                  className="w-full rounded-2xl px-4 py-3 text-[15px] outline-none resize-none focus:ring-2"
                  style={inputStyle}
                />
              </label>

              {/* Tone chips */}
              <div className="space-y-2">
                <span className="text-[13px] font-medium block" style={{ color: variant.textPrimary }}>
                  Tone
                </span>
                <div className="flex flex-wrap gap-2">
                  {availableTones.map((t) => {
                    const active = tone === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic(6);
                          onChange({ tone: t.id });
                        }}
                        className="min-h-[42px] px-4 rounded-full text-[13px] font-medium transition-colors cursor-pointer"
                        style={{
                          background: active ? variant.accentHex : 'rgba(255,255,255,0.08)',
                          color: active ? (isLight ? '#ffffff' : '#18120c') : variant.textPrimary,
                          border: `1px solid ${active ? variant.accentHex : 'rgba(255,255,255,0.18)'}`,
                        }}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Relationship chips */}
              <div className="space-y-2">
                <span className="text-[13px] font-medium block" style={{ color: variant.textPrimary }}>
                  Relationship
                </span>
                <div className="flex flex-wrap gap-2">
                  {theme.relationships.map((rel) => {
                    const active = relationship === rel;
                    return (
                      <button
                        key={rel}
                        type="button"
                        onClick={() => {
                          triggerHaptic(6);
                          onChange({ relationship: active ? '' : rel });
                        }}
                        className="min-h-[40px] px-3.5 rounded-full text-[13px] transition-colors cursor-pointer"
                        style={{
                          background: active ? `${variant.accentHex}33` : 'rgba(255,255,255,0.06)',
                          color: variant.textPrimary,
                          border: `1px solid ${active ? variant.accentHex : 'rgba(255,255,255,0.16)'}`,
                        }}
                      >
                        {rel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Age or years */}
              {theme.ageLabel && (
                <label className="block space-y-1.5">
                  <span className="text-[13px] font-medium" style={{ color: variant.textPrimary }}>
                    {theme.ageLabel}
                  </span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={150}
                    value={ageOrYears}
                    onChange={(e) => onChange({ ageOrYears: e.target.value })}
                    placeholder={theme.agePlaceholder || 'Optional'}
                    className="w-full min-h-[48px] rounded-2xl px-4 text-[16px] outline-none tabular-nums"
                    style={inputStyle}
                  />
                </label>
              )}

              {/* Up to 6 photos with automatic EXIF removal */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium" style={{ color: variant.textPrimary }}>
                    Photos ({photos.length}/6)
                  </span>
                  <span className="text-[11px]" style={{ color: variant.textMuted }}>
                    Resized & location stripped
                  </span>
                </div>

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFiles(e.target.files)}
                />

                <div className="grid grid-cols-3 gap-2.5">
                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="relative aspect-square rounded-2xl overflow-hidden"
                      style={{ border: `1px solid ${variant.accentHex}40` }}
                    >
                      <img
                        src={photo.dataUrl}
                        alt="Uploaded greeting memory"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onChange({ photos: photos.filter((p) => p.id !== photo.id) })
                        }
                        aria-label="Remove photo"
                        className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {photos.length < 6 && (
                    <button
                      type="button"
                      disabled={processingPhoto}
                      onClick={() => fileRef.current?.click()}
                      className="aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 text-[12px] cursor-pointer active:scale-95 transition-transform"
                      style={{
                        background: isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.07)',
                        border: `1px dashed ${variant.accentHex}66`,
                        color: variant.textPrimary,
                      }}
                    >
                      <ImagePlus className="w-5 h-5" />
                      <span>{processingPhoto ? 'Adding…' : 'Add'}</span>
                    </button>
                  )}
                </div>

                {photoError && (
                  <p className="text-[12.5px] text-rose-300">{photoError}</p>
                )}
              </div>
            </div>
          )}
        </div>
      </form>

      {/* Bottom primary submit CTA in thumb reach */}
      <div className="relative z-20 px-6 pb-3 pt-2 shrink-0">
        <button
          type="button"
          disabled={!canSubmit}
          onClick={() => {
            if (!canSubmit) return;
            triggerHaptic(14);
            onCompose();
          }}
          className="w-full min-h-[54px] rounded-full text-[15px] font-semibold tracking-[0.03em] shadow-lg active:scale-[0.98] transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
          style={{
            background: variant.accentHex,
            color: isLight ? '#fdfaf5' : '#18110c',
          }}
        >
          Compose my greeting
        </button>
      </div>
    </div>
  );
}
