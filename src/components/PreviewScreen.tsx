import { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, Pencil, RefreshCw } from 'lucide-react';
import { getThemeConfig, getThemeVariants } from '../themes';
import { ThemeBackdrop } from './ThemeBackdrop';
import { ThemeArtMotif } from './ThemeArtMotif';
import { ArtOrnamentFrame, ArtStyleToggle } from './ArtOrnamentFrame';
import { triggerHaptic } from '../lib/security';
import type { GreetingDraft, WishItem } from '../types';

interface PreviewScreenProps {
  draft: GreetingDraft;
  isShuffling: boolean;
  isSaving: boolean;
  isEditingExisting: boolean;
  saveError: string | null;
  onUpdateDraft: (patch: Partial<GreetingDraft>) => void;
  onShuffleWords: () => void;
  onOpenStoryPreview: () => void;
  onSaveAndShare: () => void;
  onBack: () => void;
}

type EditableField = 'headline' | 'letter' | 'quote' | 'signOff' | 'wish-0' | 'wish-1' | 'wish-2';

export function PreviewScreen({
  draft,
  isShuffling,
  isSaving,
  isEditingExisting,
  saveError,
  onUpdateDraft,
  onShuffleWords,
  onOpenStoryPreview,
  onSaveAndShare,
  onBack,
}: PreviewScreenProps) {
  const theme = getThemeConfig(draft.occasion);
  const variants = getThemeVariants(draft.occasion, draft.festivalType, draft.customPalette);
  const variant = variants[draft.variantIndex % variants.length];
  const isLight = Boolean(variant.isLightSurface);

  const [editing, setEditing] = useState<EditableField | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const cycleVariant = (dir: number) => {
    const next = (draft.variantIndex + dir + variants.length) % variants.length;
    triggerHaptic(8);
    onUpdateDraft({ variantIndex: next });
  };

  const updateWish = (idx: 0 | 1 | 2, patch: Partial<WishItem>) => {
    const nextWishes = [...draft.wishes] as [WishItem, WishItem, WishItem];
    nextWishes[idx] = { ...nextWishes[idx], ...patch };
    onUpdateDraft({ wishes: nextWishes });
  };

  return (
    <div
      className="relative flex-1 flex flex-col overflow-hidden pt-safe pb-safe"
      onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 64 && !editing) {
          cycleVariant(dx < 0 ? 1 : -1);
        }
        setTouchStartX(null);
      }}
    >
      <ThemeBackdrop
        occasion={draft.occasion}
        variant={variant}
        festivalType={draft.festivalType}
        customParticle={draft.customParticle}
        subtle
      />

      {/* Top compact bar */}
      <div className="relative z-20 flex items-center justify-between px-4 h-12 shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to details"
          className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-full cursor-pointer"
          style={{ color: variant.textPrimary }}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Variation switcher */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => cycleVariant(-1)}
            aria-label="Previous style"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full cursor-pointer"
            style={{ color: variant.textMuted }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span
            className="text-[12px] tracking-[0.14em] uppercase whitespace-nowrap"
            style={{ color: variant.textPrimary }}
          >
            {variant.name}
          </span>
          <button
            type="button"
            onClick={() => cycleVariant(1)}
            aria-label="Next style"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full cursor-pointer"
            style={{ color: variant.textMuted }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(8);
            onOpenStoryPreview();
          }}
          aria-label="Watch full animation"
          className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-full cursor-pointer"
          style={{ color: variant.accentHex }}
        >
          <Eye className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable editable letter card */}
      <div className="relative z-20 flex-1 overflow-y-auto velora-scroll px-5 pt-2 pb-5 space-y-4">
        {/* Style dots */}
        <div className="flex items-center justify-center gap-2">
          {variants.map((v, i) => (
            <button
              key={v.id}
              type="button"
              onClick={() => {
                triggerHaptic(6);
                onUpdateDraft({ variantIndex: i });
              }}
              aria-label={`Select style ${v.name}`}
              className="h-2 rounded-full transition-all cursor-pointer"
              style={{
                width: i === draft.variantIndex % variants.length ? 22 : 8,
                background:
                  i === draft.variantIndex % variants.length
                    ? variant.accentHex
                    : `${variant.accentHex}44`,
              }}
            />
          ))}
        </div>

        {/* Art style switcher + shuffle row */}
        <div className="flex items-center justify-between gap-2 px-1">
          <ArtStyleToggle
            value={draft.artStyle || 'traditional'}
            onChange={(next) => {
              triggerHaptic(8);
              onUpdateDraft({ artStyle: next });
            }}
            accentHex={variant.accentHex}
            isLight={isLight}
          />
          <button
            type="button"
            disabled={isShuffling}
            onClick={() => {
              triggerHaptic(10);
              onShuffleWords();
            }}
            className="min-h-[38px] px-3.5 rounded-full flex items-center gap-1.5 text-[12.5px] font-medium cursor-pointer active:scale-95 transition-transform whitespace-nowrap disabled:opacity-60"
            style={{
              background: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.1)',
              color: variant.textPrimary,
              border: `1px solid ${variant.accentHex}44`,
            }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isShuffling ? 'animate-spin' : ''}`} />
            Shuffle words
          </button>
        </div>

        {/* Main frosted greeting card */}
        <div
          className="relative rounded-[28px] p-6 space-y-5 shadow-2xl"
          style={{
            background: variant.surfaceCss,
            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',
            border: `1px solid ${variant.accentHex}38`,
          }}
        >
          <ArtOrnamentFrame artStyle={draft.artStyle || 'traditional'} variant={variant} />
          <div className="flex justify-center">
            <ThemeArtMotif
              occasion={draft.occasion}
              variant={variant}
              festivalType={draft.festivalType}
              size={76}
            />
          </div>

          {/* Headline (tap to edit) */}
          <div className="text-center">
            {editing === 'headline' ? (
              <input
                type="text"
                autoFocus
                maxLength={140}
                value={draft.headline}
                onChange={(e) => onUpdateDraft({ headline: e.target.value })}
                onBlur={() => setEditing(null)}
                onKeyDown={(e) => e.key === 'Enter' && setEditing(null)}
                className="w-full text-center text-[30px] leading-tight bg-transparent border-b outline-none pb-1"
                style={{
                  fontFamily: theme.displayFont,
                  color: variant.accentHex,
                  borderColor: variant.accentHex,
                }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setEditing('headline')}
                className="group relative w-full text-center text-[34px] leading-[1.08] cursor-pointer"
                style={{ fontFamily: theme.displayFont, color: variant.accentHex }}
              >
                {draft.headline}
                <Pencil className="inline-block w-3.5 h-3.5 ml-2 opacity-40 align-middle" />
              </button>
            )}
          </div>

          {/* Letter (tap to edit) */}
          <div>
            {editing === 'letter' ? (
              <textarea
                autoFocus
                rows={7}
                maxLength={2400}
                value={draft.letter}
                onChange={(e) => onUpdateDraft({ letter: e.target.value })}
                onBlur={() => setEditing(null)}
                className="w-full text-[15.5px] leading-relaxed bg-transparent border rounded-xl p-3 outline-none resize-none"
                style={{
                  fontFamily: theme.bodyFont,
                  color: variant.textPrimary,
                  borderColor: variant.accentHex,
                }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setEditing('letter')}
                className="w-full text-left text-[15.5px] leading-[1.68] whitespace-pre-line cursor-pointer"
                style={{ fontFamily: theme.bodyFont, color: variant.textPrimary }}
              >
                {draft.letter}
              </button>
            )}
          </div>

          {/* Divider */}
          <div className="h-px w-20 mx-auto" style={{ background: `${variant.accentHex}44` }} />

          {/* Quote */}
          <div className="text-center">
            {editing === 'quote' ? (
              <input
                type="text"
                autoFocus
                maxLength={260}
                value={draft.quote}
                onChange={(e) => onUpdateDraft({ quote: e.target.value })}
                onBlur={() => setEditing(null)}
                onKeyDown={(e) => e.key === 'Enter' && setEditing(null)}
                className="w-full text-center italic text-[14.5px] bg-transparent border-b outline-none pb-1"
                style={{ color: variant.textMuted, borderColor: variant.accentHex }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setEditing('quote')}
                className="italic text-[14.5px] leading-relaxed cursor-pointer"
                style={{ fontFamily: theme.bodyFont, color: variant.textMuted }}
              >
                “{draft.quote}”
              </button>
            )}
          </div>

          {/* Three wishes preview */}
          <div className="grid grid-cols-1 gap-2.5 pt-1">
            {draft.wishes.map((w, idx) => {
              const key = `wish-${idx}` as EditableField;
              const isEd = editing === key;
              return (
                <div
                  key={idx}
                  className="rounded-2xl p-3.5"
                  style={{
                    background: isLight ? 'rgba(255,255,255,0.52)' : 'rgba(255,255,255,0.06)',
                    border: `1px solid ${variant.accentHex}28`,
                  }}
                >
                  {isEd ? (
                    <div className="space-y-1.5">
                      <input
                        type="text"
                        autoFocus
                        maxLength={60}
                        value={w.title}
                        onChange={(e) => updateWish(idx as 0 | 1 | 2, { title: e.target.value })}
                        className="w-full text-[13.5px] font-semibold bg-transparent border-b outline-none"
                        style={{ color: variant.accentHex, borderColor: variant.accentHex }}
                      />
                      <input
                        type="text"
                        maxLength={240}
                        value={w.body}
                        onChange={(e) => updateWish(idx as 0 | 1 | 2, { body: e.target.value })}
                        onBlur={() => setEditing(null)}
                        className="w-full text-[13px] bg-transparent outline-none"
                        style={{ color: variant.textPrimary }}
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditing(key)}
                      className="w-full text-left cursor-pointer"
                    >
                      <div className="text-[13px] font-semibold" style={{ color: variant.accentHex }}>
                        {w.title}
                      </div>
                      <div className="text-[13px] mt-0.5 leading-snug" style={{ color: variant.textPrimary }}>
                        {w.body}
                      </div>
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sign-off */}
          <div className="text-right pt-1">
            {editing === 'signOff' ? (
              <input
                type="text"
                autoFocus
                maxLength={120}
                value={draft.signOff}
                onChange={(e) => onUpdateDraft({ signOff: e.target.value })}
                onBlur={() => setEditing(null)}
                onKeyDown={(e) => e.key === 'Enter' && setEditing(null)}
                className="w-full text-right text-[20px] bg-transparent border-b outline-none pb-1"
                style={{
                  fontFamily: theme.displayFont,
                  color: variant.accentHex,
                  borderColor: variant.accentHex,
                }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setEditing('signOff')}
                className="text-[22px] leading-snug cursor-pointer"
                style={{ fontFamily: theme.displayFont, color: variant.accentHex }}
              >
                {draft.signOff}
              </button>
            )}
          </div>
        </div>

        {/* Privacy notice */}
        <p className="text-center text-[11.5px] leading-relaxed px-2" style={{ color: variant.textMuted }}>
          Anyone with your private link can view this greeting. You can edit or delete it from this device.
        </p>

        {saveError && (
          <p className="text-center text-[13px] text-rose-300 px-2">{saveError}</p>
        )}
      </div>

      {/* Bottom dual actions in thumb reach */}
      <div className="relative z-20 px-5 pb-3 pt-2 flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(8);
            onOpenStoryPreview();
          }}
          className="min-h-[54px] px-5 rounded-full text-[14px] font-medium flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform whitespace-nowrap"
          style={{
            background: isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)',
            color: variant.textPrimary,
            border: `1px solid ${variant.accentHex}44`,
          }}
        >
          <Eye className="w-4 h-4" />
          Preview
        </button>
        <button
          type="button"
          disabled={isSaving}
          onClick={() => {
            triggerHaptic(14);
            onSaveAndShare();
          }}
          className="flex-1 min-h-[54px] rounded-full text-[15px] font-semibold tracking-[0.03em] shadow-lg active:scale-[0.98] transition-transform cursor-pointer disabled:opacity-60 whitespace-nowrap"
          style={{
            background: variant.accentHex,
            color: isLight ? '#fdfaf5' : '#18110c',
          }}
        >
          {isSaving ? 'Saving…' : isEditingExisting ? 'Save changes' : 'Create link & QR'}
        </button>
      </div>
    </div>
  );
}
