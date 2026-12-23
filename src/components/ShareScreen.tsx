import { useEffect, useMemo, useRef, useState } from 'react';
import QRCodeStyling from 'qr-code-styling';
import { toPng } from 'html-to-image';
import {
  Check,
  Copy,
  Download,
  Eye,
  MessageCircle,
  Pencil,
  Printer,
  Share2,
  Trash2,
} from 'lucide-react';
import { getThemeConfig, resolveThemeVariant } from '../themes';
import { ThemeBackdrop } from './ThemeBackdrop';
import { ThemeArtMotif } from './ThemeArtMotif';
import { ArtOrnamentFrame } from './ArtOrnamentFrame';
import { getEditorialPlate } from '../data/editorialPlates';
import { triggerHaptic } from '../lib/security';
import type { GreetingDraft } from '../types';

interface ShareScreenProps {
  greetingId: string;
  draft: GreetingDraft;
  onOpenGreeting: () => void;
  onEdit: () => void;
  onDelete: () => Promise<void>;
  onCreateAnother: () => void;
}

function makeCenterIconDataUrl(color: string, isSolemn: boolean): string {
  const path = isSolemn
    ? `<path d="M24 11 C20 18 20 24 24 27 C28 24 28 18 24 11 Z" fill="${color}"/><rect x="19" y="29" width="10" height="10" rx="2" fill="${color}" opacity="0.7"/>`
    : `<path d="M24 10 L27.5 20.5 L38 24 L27.5 27.5 L24 38 L20.5 27.5 L10 24 L20.5 20.5 Z" fill="${color}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><rect width="48" height="48" rx="24" fill="#ffffff"/>${path}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function ShareScreen({
  greetingId,
  draft,
  onOpenGreeting,
  onEdit,
  onDelete,
  onCreateAnother,
}: ShareScreenProps) {
  const theme = getThemeConfig(draft.occasion);
  const variant = resolveThemeVariant(
    draft.occasion,
    draft.variantIndex,
    draft.festivalType,
    draft.customPalette
  );
  const isLight = Boolean(variant.isLightSurface);
  const storyPlate = useMemo(
    () => getEditorialPlate(draft.occasion, draft.artStyle || 'traditional', draft.festivalType),
    [draft.occasion, draft.artStyle, draft.festivalType]
  );

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return `/g/${greetingId}`;
    return `${window.location.origin}/g/${greetingId}`;
  }, [greetingId]);

  const qrContainerRef = useRef<HTMLDivElement | null>(null);
  const qrInstanceRef = useRef<QRCodeStyling | null>(null);
  const storyExportRef = useRef<HTMLDivElement | null>(null);
  const printExportRef = useRef<HTMLDivElement | null>(null);

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState<'story' | 'print' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const qr = new QRCodeStyling({
      width: 220,
      height: 220,
      type: 'svg',
      data: shareUrl,
      margin: 10,
      qrOptions: {
        errorCorrectionLevel: 'H',
      },
      image: makeCenterIconDataUrl(variant.qrDark, theme.isSolemn),
      imageOptions: {
        crossOrigin: 'anonymous',
        margin: 4,
        imageSize: 0.34,
      },
      dotsOptions: {
        color: variant.qrDark,
        type: 'rounded',
      },
      backgroundOptions: {
        color: variant.qrLight,
      },
      cornersSquareOptions: {
        color: variant.qrDark,
        type: 'extra-rounded',
      },
      cornersDotOptions: {
        color: variant.qrDark,
        type: 'dot',
      },
    });

    qrInstanceRef.current = qr;
    if (qrContainerRef.current) {
      qrContainerRef.current.innerHTML = '';
      qr.append(qrContainerRef.current);
    }

    let createdUrl = '';
    qr.getRawData('png')
      .then((blob) => {
        if (!blob) return;
        createdUrl = URL.createObjectURL(blob as Blob);
        setQrDataUrl(createdUrl);
      })
      .catch(() => {
        // Ignore raw preview conversion errors
      });

    return () => {
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [shareUrl, variant.qrDark, variant.qrLight, theme.isSolemn]);

  const handleCopy = async () => {
    triggerHaptic(10);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setActionError('Could not copy link. Select and copy it manually.');
    }
  };

  const handleNativeShare = async () => {
    triggerHaptic(10);
    const title = theme.isSolemn
      ? `In loving memory of ${draft.recipientName}`
      : `A ${theme.label} greeting for ${draft.recipientName}`;
    const text = theme.isSolemn
      ? `A quiet tribute created for ${draft.recipientName}.`
      : `I made a greeting for you on Velora:`;

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch {
        // User cancelled or share failed; fall back silently
      }
    }
    await handleCopy();
  };

  const handleWhatsApp = () => {
    triggerHaptic(10);
    const message = theme.isSolemn
      ? `In loving memory of ${draft.recipientName} — view this tribute: ${shareUrl}`
      : `I made a special ${theme.label.toLowerCase()} greeting for you, ${draft.recipientName}: ${shareUrl}`;
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  const handleDownloadQr = () => {
    triggerHaptic(10);
    qrInstanceRef.current?.download({
      name: `velora-${draft.recipientName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'greeting'}-qr`,
      extension: 'png',
    });
  };

  const downloadNodeAsPng = async (
    node: HTMLDivElement | null,
    filename: string,
    kind: 'story' | 'print'
  ) => {
    if (!node) return;
    setActionError(null);
    setExporting(kind);
    triggerHaptic(10);
    try {
      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement('a');
      link.download = filename;
      link.href = dataUrl;
      link.click();
    } catch {
      setActionError('Image download could not complete on this browser.');
    } finally {
      setExporting(null);
    }
  };

  const handleDeleteConfirmed = async () => {
    setDeleting(true);
    setActionError(null);
    try {
      await onDelete();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete greeting.');
      setDeleting(false);
    }
  };

  const safeSlug = draft.recipientName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'greeting';

  return (
    <div className="relative flex-1 flex flex-col overflow-hidden pt-safe pb-safe">
      <ThemeBackdrop
        occasion={draft.occasion}
        variant={variant}
        festivalType={draft.festivalType}
        customParticle={draft.customParticle}
        subtle
      />

      {/* Scrollable Share Studio */}
      <div className="relative z-20 flex-1 overflow-y-auto velora-scroll px-5 pt-4 pb-6 space-y-5">
        <div className="text-center space-y-1">
          <p className="text-xs tracking-[0.22em] uppercase" style={{ color: variant.textMuted }}>
            {theme.isSolemn ? 'Tribute ready' : 'Ready to share'}
          </p>
          <h1
            className="text-[38px] leading-tight"
            style={{ fontFamily: theme.displayFont, color: variant.accentHex }}
          >
            For {draft.recipientName}
          </h1>
        </div>

        {/* Scannable QR Card */}
        <div className="flex flex-col items-center">
          <div
            className="p-4 rounded-[26px] shadow-2xl"
            style={{
              background: variant.qrLight,
              border: `2px solid ${variant.accentHex}66`,
            }}
          >
            <div
              ref={qrContainerRef}
              className="w-[220px] h-[220px] flex items-center justify-center rounded-xl overflow-hidden"
            />
          </div>
          <p className="text-[12px] mt-3 text-center max-w-[260px]" style={{ color: variant.textMuted }}>
            {theme.isSolemn
              ? 'Scan to open this remembrance tribute on any phone.'
              : 'Scan from any screen or printout to open your greeting.'}
          </p>
        </div>

        {/* Primary Share Buttons */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleNativeShare}
            className="min-h-[52px] rounded-2xl flex items-center justify-center gap-2 text-[14px] font-semibold cursor-pointer active:scale-95 transition-transform"
            style={{
              background: variant.accentHex,
              color: isLight ? '#fdfaf5' : '#18110c',
            }}
          >
            <Share2 className="w-4 h-4" />
            Share
          </button>
          <button
            type="button"
            onClick={handleWhatsApp}
            className="min-h-[52px] rounded-2xl flex items-center justify-center gap-2 text-[14px] font-medium cursor-pointer active:scale-95 transition-transform"
            style={{
              background: isLight ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.12)',
              color: variant.textPrimary,
              border: `1px solid ${variant.accentHex}40`,
            }}
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp
          </button>
        </div>

        {/* Copy link bar */}
        <div
          className="rounded-2xl p-2 pl-4 flex items-center gap-2"
          style={{
            background: variant.surfaceCss,
            border: `1px solid ${variant.accentHex}33`,
          }}
        >
          <span
            className="flex-1 text-[12.5px] truncate font-mono"
            style={{ color: variant.textPrimary }}
          >
            {shareUrl}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[42px] px-4 rounded-xl flex items-center gap-1.5 text-[13px] font-medium cursor-pointer whitespace-nowrap"
            style={{
              background: variant.accentHex,
              color: isLight ? '#fdfaf5' : '#18110c',
            }}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        {/* Download controls */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={handleDownloadQr}
            className="w-full min-h-[48px] px-4 rounded-2xl flex items-center justify-between text-[14px] font-medium cursor-pointer active:opacity-85"
            style={{
              background: variant.surfaceCss,
              color: variant.textPrimary,
              border: `1px solid ${variant.accentHex}28`,
            }}
          >
            <span>Download QR code</span>
            <Download className="w-4 h-4 opacity-80" />
          </button>

          <button
            type="button"
            disabled={exporting === 'story'}
            onClick={() =>
              downloadNodeAsPng(storyExportRef.current, `velora-story-${safeSlug}.png`, 'story')
            }
            className="w-full min-h-[48px] px-4 rounded-2xl flex items-center justify-between text-[14px] font-medium cursor-pointer active:opacity-85 disabled:opacity-60"
            style={{
              background: variant.surfaceCss,
              color: variant.textPrimary,
              border: `1px solid ${variant.accentHex}28`,
            }}
          >
            <span>{exporting === 'story' ? 'Creating story image…' : 'Download 1080×1920 story image'}</span>
            <Download className="w-4 h-4 opacity-80" />
          </button>

          <button
            type="button"
            disabled={exporting === 'print'}
            onClick={() =>
              downloadNodeAsPng(printExportRef.current, `velora-card-${safeSlug}.png`, 'print')
            }
            className="w-full min-h-[48px] px-4 rounded-2xl flex items-center justify-between text-[14px] font-medium cursor-pointer active:opacity-85 disabled:opacity-60"
            style={{
              background: variant.surfaceCss,
              color: variant.textPrimary,
              border: `1px solid ${variant.accentHex}28`,
            }}
          >
            <span>
              {exporting === 'print' ? 'Creating printable card…' : 'Download printable QR card'}
            </span>
            <Printer className="w-4 h-4 opacity-80" />
          </button>
        </div>

        {/* Open / Edit / Delete device actions */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={onOpenGreeting}
            className="min-h-[44px] px-4 rounded-full flex items-center gap-1.5 text-[13px] font-medium cursor-pointer"
            style={{
              background: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)',
              color: variant.textPrimary,
            }}
          >
            <Eye className="w-4 h-4" />
            Open greeting
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="min-h-[44px] px-4 rounded-full flex items-center gap-1.5 text-[13px] font-medium cursor-pointer"
            style={{
              background: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)',
              color: variant.textPrimary,
            }}
          >
            <Pencil className="w-4 h-4" />
            Edit
          </button>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="min-h-[44px] px-4 rounded-full flex items-center gap-1.5 text-[13px] font-medium cursor-pointer text-rose-300"
              style={{
                background: 'rgba(180,50,60,0.16)',
              }}
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          ) : (
            <button
              type="button"
              disabled={deleting}
              onClick={handleDeleteConfirmed}
              className="min-h-[44px] px-4 rounded-full flex items-center gap-1.5 text-[13px] font-semibold cursor-pointer bg-rose-600 text-white"
            >
              {deleting ? 'Deleting…' : 'Confirm delete'}
            </button>
          )}
        </div>

        <p className="text-center text-[11.5px] leading-relaxed px-3" style={{ color: variant.textMuted }}>
          Anyone with this exact link can view it. It is never listed publicly, and only this device can edit or delete it.
        </p>

        {actionError && (
          <p className="text-center text-[12.5px] text-rose-300 px-3">{actionError}</p>
        )}

        <div className="pt-1 pb-2 text-center">
          <button
            type="button"
            onClick={onCreateAnother}
            className="text-[13px] underline underline-offset-4 cursor-pointer"
            style={{ color: variant.accentHex }}
          >
            Create another greeting
          </button>
        </div>
      </div>

      {/* Offscreen 1080x1920 story export template (scaled 540x960 at pixelRatio: 2 -> 1080x1920) */}
      <div className="fixed -left-[9999px] top-0 pointer-events-none" aria-hidden="true">
        <div
          ref={storyExportRef}
          style={{
            width: 540,
            height: 960,
            background: variant.backgroundCss,
            color: '#faf3e6',
            padding: 52,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <img
            src={storyPlate.src}
            alt=""
            referrerPolicy="no-referrer"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.42,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: storyPlate.tintOverlay,
            }}
          />
          <ArtOrnamentFrame artStyle={draft.artStyle || 'traditional'} variant={{ ...variant, accentHex: '#efd49a', accentSoftHex: '#f6ead0' }} />
          <div style={{ position: 'relative', zIndex: 10, fontFamily: "'Cinzel', Georgia, serif", letterSpacing: '0.28em', fontSize: 15, color: '#efd49a', textTransform: 'uppercase' }}>
            Velora
          </div>

          <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
            <ThemeArtMotif
              occasion={draft.occasion}
              variant={{ ...variant, accentHex: '#efd49a', accentSoftHex: '#f6ead0' }}
              festivalType={draft.festivalType}
              size={132}
            />
            <div style={{ fontFamily: theme.displayFont, fontSize: 64, lineHeight: 1.05, color: '#efd49a' }}>
              {draft.recipientName}
            </div>
            <div style={{ fontFamily: theme.bodyFont, fontSize: 22, lineHeight: 1.45, maxWidth: 420, color: '#faf3e6' }}>
              {draft.headline}
            </div>
            <div style={{ fontFamily: theme.bodyFont, fontSize: 17, fontStyle: 'italic', maxWidth: 400, color: 'rgba(246,238,226,0.85)' }}>
              “{draft.quote}”
            </div>
          </div>

          <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            {qrDataUrl && (
              <div style={{ padding: 14, borderRadius: 20, background: variant.qrLight }}>
                <img src={qrDataUrl} alt="" style={{ width: 136, height: 136, display: 'block' }} />
              </div>
            )}
            <div style={{ fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(246,238,226,0.8)' }}>
              {theme.isSolemn ? 'Scan to view tribute' : 'Scan to open your greeting'}
            </div>
          </div>
        </div>

        {/* Offscreen printable card template */}
        <div
          ref={printExportRef}
          style={{
            width: 600,
            height: 820,
            background: '#faf7f1',
            color: '#221c18',
            padding: 56,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            textAlign: 'center',
            border: `10px solid ${variant.qrDark}`,
          }}
        >
          <div style={{ fontFamily: "'Cinzel', Georgia, serif", letterSpacing: '0.28em', fontSize: 14, color: variant.qrDark, textTransform: 'uppercase' }}>
            Velora
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
            <div style={{ fontFamily: theme.displayFont, fontSize: 52, lineHeight: 1.1, color: variant.qrDark }}>
              For {draft.recipientName}
            </div>
            <div style={{ fontFamily: theme.bodyFont, fontSize: 20, color: '#473c35' }}>
              {theme.isSolemn
                ? 'Scan to open this quiet tribute'
                : 'Scan to open your surprise'}
            </div>
          </div>

          <div style={{ padding: 20, borderRadius: 24, background: variant.qrLight, border: `2px solid ${variant.qrDark}33` }}>
            {qrDataUrl && (
              <img src={qrDataUrl} alt="" style={{ width: 250, height: 250, display: 'block' }} />
            )}
          </div>

          <div style={{ fontFamily: theme.bodyFont, fontSize: 18, color: '#5b4e45' }}>
            From {draft.senderName}
          </div>
        </div>
      </div>
    </div>
  );
}
