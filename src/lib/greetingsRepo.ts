import {
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  generateEditToken,
  generateRandomId,
  getEditToken,
  removeEditToken,
  sanitizePlainText,
  saveEditToken,
  sha256Hex,
} from './security';
import type { GreetingDraft, GreetingPhotoRecord, SavedGreeting } from '../types';

function cleanOptionalString(val: string | undefined, maxLen: number): string | undefined {
  if (!val) return undefined;
  const cleaned = sanitizePlainText(val, maxLen);
  return cleaned.length > 0 ? cleaned : undefined;
}

function buildGreetingPayload(
  id: string,
  draft: GreetingDraft,
  editTokenHash: string,
  isCreate: boolean
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    id,
    occasion: draft.occasion,
    recipientName: sanitizePlainText(draft.recipientName, 60) || 'Friend',
    senderName: sanitizePlainText(draft.senderName, 60) || 'Someone special',
    tone: draft.tone,
    variantIndex: Math.min(5, Math.max(0, Math.floor(draft.variantIndex || 0))),
    headline: sanitizePlainText(draft.headline, 140) || 'For You',
    letter: sanitizePlainText(draft.letter, 2400),
    wishes: draft.wishes.slice(0, 3).map((w) => ({
      title: sanitizePlainText(w.title, 60) || 'Wish',
      body: sanitizePlainText(w.body, 240) || 'May bright days meet you.',
    })),
    quote: sanitizePlainText(draft.quote, 260),
    signOff: sanitizePlainText(draft.signOff, 120) || 'With warmth,',
    photoIds: draft.photos.slice(0, 6).map((p) => p.id),
    editTokenHash,
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    payload.createdAt = serverTimestamp();
  }

  const memory = cleanOptionalString(draft.memory, 320);
  if (memory) payload.memory = memory;

  if (draft.artStyle === 'traditional' || draft.artStyle === 'modern') {
    payload.artStyle = draft.artStyle;
  }

  const relationship = cleanOptionalString(draft.relationship, 40);
  if (relationship) payload.relationship = relationship;

  if (typeof draft.ageOrYears === 'number' && Number.isFinite(draft.ageOrYears)) {
    const intVal = Math.floor(draft.ageOrYears);
    if (intVal >= 0 && intVal <= 150) {
      payload.ageOrYears = intVal;
    }
  }

  if (draft.occasion === 'festival' && draft.festivalType) {
    payload.festivalType = draft.festivalType;
  }
  if (draft.occasion === 'custom') {
    if (draft.customPalette) payload.customPalette = draft.customPalette;
    if (draft.customParticle) payload.customParticle = draft.customParticle;
  }

  return payload;
}

export async function publishGreeting(draft: GreetingDraft): Promise<{ id: string }> {
  const id = generateRandomId(26);
  const editToken = generateEditToken();
  const editTokenHash = await sha256Hex(editToken);

  const greetingRef = doc(db, 'greetings', id);
  const batch = writeBatch(db);

  batch.set(greetingRef, buildGreetingPayload(id, draft, editTokenHash, true));

  const photos = draft.photos.slice(0, 6);
  photos.forEach((photo, index) => {
    const photoRef = doc(db, 'greetings', id, 'photos', photo.id);
    const photoPayload: Record<string, unknown> = {
      id: photo.id,
      greetingId: id,
      order: index,
      mimeType: photo.mimeType,
      dataUrl: photo.dataUrl,
      width: Math.min(1600, Math.max(1, Math.round(photo.width))),
      height: Math.min(1600, Math.max(1, Math.round(photo.height))),
      createdAt: serverTimestamp(),
    };
    const caption = cleanOptionalString(photo.caption, 100);
    if (caption) photoPayload.caption = caption;
    batch.set(photoRef, photoPayload);
  });

  try {
    await batch.commit();
    saveEditToken(id, editToken);
    return { id };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `greetings/${id}`);
  }
}

export async function fetchGreetingById(
  id: string
): Promise<{ greeting: SavedGreeting; photos: GreetingPhotoRecord[] } | null> {
  if (!id || id.length < 20 || id.length > 64 || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return null;
  }

  const greetingPath = `greetings/${id}`;
  let snap;
  try {
    snap = await getDoc(doc(db, 'greetings', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, greetingPath);
  }

  if (!snap.exists()) {
    return null;
  }

  const greeting = snap.data() as SavedGreeting;
  const photoIds = Array.isArray(greeting.photoIds) ? greeting.photoIds.slice(0, 6) : [];

  const photoPromises = photoIds.map(async (photoId) => {
    if (!/^[a-zA-Z0-9_-]+$/.test(photoId)) return null;
    try {
      const pSnap = await getDoc(doc(db, 'greetings', id, 'photos', photoId));
      return pSnap.exists() ? (pSnap.data() as GreetingPhotoRecord) : null;
    } catch {
      return null;
    }
  });

  const fetched = await Promise.all(photoPromises);
  const photos = fetched
    .filter((p): p is GreetingPhotoRecord => p !== null)
    .sort((a, b) => a.order - b.order);

  return { greeting, photos };
}

export async function updateGreetingWithToken(
  id: string,
  draft: GreetingDraft,
  existingPhotoIds: string[]
): Promise<boolean> {
  const token = getEditToken(id);
  if (!token) {
    throw new Error('This greeting can only be edited from the device that created it.');
  }
  const editTokenHash = await sha256Hex(token);
  const greetingRef = doc(db, 'greetings', id);
  const proofRef = doc(db, 'greetings', id, 'editProofs', 'latest');
  const batch = writeBatch(db);

  batch.set(proofRef, {
    proofToken: token,
    action: 'update',
    at: serverTimestamp(),
  });

  // Update main document (preserve createdAt via merge=false using existing fields)
  const existingSnap = await getDoc(greetingRef);
  if (!existingSnap.exists()) {
    throw new Error('This greeting no longer exists.');
  }
  const existingData = existingSnap.data() as SavedGreeting;

  const updatedPayload = buildGreetingPayload(id, draft, editTokenHash, false);
  updatedPayload.createdAt = existingData.createdAt;
  batch.set(greetingRef, updatedPayload);

  // Sync removed / added photos
  const nextIds = new Set(draft.photos.slice(0, 6).map((p) => p.id));
  const prevIds = new Set(existingPhotoIds);

  existingPhotoIds.forEach((oldId) => {
    if (!nextIds.has(oldId)) {
      batch.delete(doc(db, 'greetings', id, 'photos', oldId));
    }
  });

  draft.photos.slice(0, 6).forEach((photo, index) => {
    if (!prevIds.has(photo.id)) {
      const photoRef = doc(db, 'greetings', id, 'photos', photo.id);
      const photoPayload: Record<string, unknown> = {
        id: photo.id,
        greetingId: id,
        order: index,
        mimeType: photo.mimeType,
        dataUrl: photo.dataUrl,
        width: Math.min(1600, Math.max(1, Math.round(photo.width))),
        height: Math.min(1600, Math.max(1, Math.round(photo.height))),
        createdAt: serverTimestamp(),
      };
      const caption = cleanOptionalString(photo.caption, 100);
      if (caption) photoPayload.caption = caption;
      batch.set(photoRef, photoPayload);
    }
  });

  try {
    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `greetings/${id}`);
  }
}

export async function deleteGreetingWithToken(
  id: string,
  photoIds: string[]
): Promise<boolean> {
  const token = getEditToken(id);
  if (!token) {
    throw new Error('This greeting can only be deleted from the device that created it.');
  }

  const batch = writeBatch(db);
  const proofRef = doc(db, 'greetings', id, 'editProofs', 'latest');
  batch.set(proofRef, {
    proofToken: token,
    action: 'delete',
    at: serverTimestamp(),
  });

  photoIds.slice(0, 6).forEach((photoId) => {
    if (/^[a-zA-Z0-9_-]+$/.test(photoId)) {
      batch.delete(doc(db, 'greetings', id, 'photos', photoId));
    }
  });

  batch.delete(doc(db, 'greetings', id));

  try {
    await batch.commit();
    removeEditToken(id);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `greetings/${id}`);
  }
}

export function canManageGreetingOnDevice(id: string): boolean {
  return Boolean(getEditToken(id));
}
