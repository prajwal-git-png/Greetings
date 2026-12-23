/**
 * Security utilities for capability IDs, SHA-256 sender edit tokens,
 * plain-text sanitization, and client-side image stripping/resizing.
 */

const TOKEN_STORAGE_KEY = 'velora_edit_tokens_v1';

function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let out = '';
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

export function generateRandomId(length = 26): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let id = '';
  for (let i = 0; i < length; i += 1) {
    id += alphabet[bytes[i] % alphabet.length];
  }
  return id;
}

export function generateEditToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return toHex(bytes.buffer);
}

export async function sha256Hex(input: string): Promise<string> {
  const encoded = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return toHex(digest);
}

export function saveEditToken(greetingId: string, token: string): void {
  try {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
    const map: Record<string, string> = raw ? JSON.parse(raw) : {};
    map[greetingId] = token;
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function getEditToken(greetingId: string): string | null {
  try {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!raw) return null;
    const map: Record<string, string> = JSON.parse(raw);
    return typeof map[greetingId] === 'string' ? map[greetingId] : null;
  } catch {
    return null;
  }
}

export function removeEditToken(greetingId: string): void {
  try {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!raw) return;
    const map: Record<string, string> = JSON.parse(raw);
    delete map[greetingId];
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore
  }
}

export function sanitizePlainText(input: string, maxLength: number): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export interface ProcessedPhoto {
  id: string;
  dataUrl: string;
  mimeType: 'image/jpeg' | 'image/webp';
  width: number;
  height: number;
  caption?: string;
}

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

/**
 * Validates file type/size, resizes to max 1600px (and downscales quality to fit
 * safely under Firestore's 1MB document limit), and re-encodes via canvas which
 * strips all EXIF / GPS / camera metadata.
 */
export async function processUploadedImage(file: File): Promise<ProcessedPhoto> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase()) && !file.type.startsWith('image/')) {
    throw new Error('Please choose a JPEG, PNG, or WebP photo.');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Each photo must be under 15 MB.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('This image could not be read.'));
      el.src = objectUrl;
    });

    const MAX_DIM = 1600;
    const TARGET_BYTES = 520_000; // safe margin inside 1MB Firestore doc
    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

    if (width > MAX_DIM || height > MAX_DIM) {
      const scale = Math.min(MAX_DIM / width, MAX_DIM / height);
      width = Math.max(1, Math.round(width * scale));
      height = Math.max(1, Math.round(height * scale));
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image processing is not supported on this browser.');

    const attemptEncode = (w: number, h: number, quality: number): { url: string; mime: 'image/jpeg' | 'image/webp' } => {
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      // JPEG universally supported and strips all EXIF metadata
      const url = canvas.toDataURL('image/jpeg', quality);
      return { url, mime: 'image/jpeg' };
    };

    let quality = 0.82;
    let curW = width;
    let curH = height;
    let result = attemptEncode(curW, curH, quality);

    for (let i = 0; i < 6 && result.url.length > TARGET_BYTES; i += 1) {
      if (quality > 0.56) {
        quality -= 0.1;
      } else {
        curW = Math.max(480, Math.round(curW * 0.8));
        curH = Math.max(480, Math.round(curH * 0.8));
      }
      result = attemptEncode(curW, curH, quality);
    }

    if (result.url.length > 820_000) {
      throw new Error('This photo is still too large after compression.');
    }

    return {
      id: generateRandomId(16),
      dataUrl: result.url,
      mimeType: result.mime,
      width: curW,
      height: curH,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function triggerHaptic(pattern: number | number[] = 12): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore if blocked by browser policy
    }
  }
}
