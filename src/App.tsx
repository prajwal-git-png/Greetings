import { useEffect, useState } from 'react';
import { StudioShell } from './components/StudioShell';
import { WelcomeScreen } from './components/WelcomeScreen';
import { OccasionScreen } from './components/OccasionScreen';
import { DetailsScreen } from './components/DetailsScreen';
import { ComposingScreen } from './components/ComposingScreen';
import { PreviewScreen } from './components/PreviewScreen';
import { ShareScreen } from './components/ShareScreen';
import { RecipientExperience } from './components/RecipientExperience';
import { GreetingViewer } from './components/GreetingViewer';
import { getThemeConfig } from './themes';
import { composeGreetingCopy } from './lib/composer';
import { testFirestoreConnection } from './lib/firebase';
import {
  deleteGreetingWithToken,
  publishGreeting,
  updateGreetingWithToken,
} from './lib/greetingsRepo';
import type { ProcessedPhoto } from './lib/security';
import type {
  ArtStyleId,
  CustomPaletteId,
  CustomParticleId,
  FestivalType,
  GreetingDraft,
  OccasionId,
  ToneId,
} from './types';

type StudioStep = 'welcome' | 'occasion' | 'details' | 'composing' | 'preview' | 'share';

function getGreetingIdFromPath(): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.pathname.match(/^\/g\/([a-zA-Z0-9_-]{20,64})\/?$/);
  return match ? match[1] : null;
}

export default function App() {
  const [routeGreetingId, setRouteGreetingId] = useState<string | null>(() =>
    getGreetingIdFromPath()
  );
  const [step, setStep] = useState<StudioStep>('welcome');
  const [storyPreviewOpen, setStoryPreviewOpen] = useState(false);

  // Builder state
  const [occasion, setOccasion] = useState<OccasionId>('love');
  const [artStyle, setArtStyle] = useState<ArtStyleId>('traditional');
  const [festivalType, setFestivalType] = useState<FestivalType>('christmas');
  const [customPalette, setCustomPalette] = useState<CustomPaletteId>('obsidian_gold');
  const [customParticle, setCustomParticle] = useState<CustomParticleId>('gold_dust');
  const [recipientName, setRecipientName] = useState('');
  const [senderName, setSenderName] = useState('');
  const [memory, setMemory] = useState('');
  const [relationship, setRelationship] = useState('');
  const [tone, setTone] = useState<ToneId>('poetic');
  const [ageOrYears, setAgeOrYears] = useState('');
  const [photos, setPhotos] = useState<ProcessedPhoto[]>([]);

  // Composed draft + saved state
  const [draft, setDraft] = useState<GreetingDraft | null>(null);
  const [shuffleSeed, setShuffleSeed] = useState(1);
  const [isShuffling, setIsShuffling] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [publishedId, setPublishedId] = useState<string | null>(null);
  const [publishedPhotoIds, setPublishedPhotoIds] = useState<string[]>([]);

  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRouteGreetingId(getGreetingIdFromPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateHome = () => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setRouteGreetingId(null);
    setStoryPreviewOpen(false);
    setStep('occasion');
  };

  const navigateToGreeting = (id: string) => {
    window.history.pushState({}, '', `/g/${id}`);
    setRouteGreetingId(id);
  };

  const handleSelectOccasion = (nextOcc: OccasionId) => {
    setOccasion(nextOcc);
    const nextTheme = getThemeConfig(nextOcc);
    setTone(nextTheme.defaultTone);
    setRelationship('');
  };

  const parseAge = (): number | undefined => {
    const trimmed = ageOrYears.trim();
    if (!trimmed) return undefined;
    const n = Number(trimmed);
    if (!Number.isFinite(n) || n < 0 || n > 150) return undefined;
    return Math.floor(n);
  };

  const runCompose = async () => {
    setStep('composing');
    setSaveError(null);
    const startMs = Date.now();

    const copy = await composeGreetingCopy({
      occasion,
      festivalType: occasion === 'festival' ? festivalType : undefined,
      recipientName: recipientName.trim(),
      senderName: senderName.trim(),
      memory: memory.trim() || undefined,
      relationship: relationship.trim() || undefined,
      tone,
      ageOrYears: parseAge(),
      seed: shuffleSeed,
    });

    const elapsed = Date.now() - startMs;
    const minWait = occasion === 'memorial' ? 2400 : 2100;
    if (elapsed < minWait) {
      await new Promise((r) => window.setTimeout(r, minWait - elapsed));
    }

    setDraft({
      occasion,
      artStyle,
      festivalType: occasion === 'festival' ? festivalType : undefined,
      customPalette: occasion === 'custom' ? customPalette : undefined,
      customParticle: occasion === 'custom' ? customParticle : undefined,
      recipientName: recipientName.trim(),
      senderName: senderName.trim(),
      memory: memory.trim() || undefined,
      relationship: relationship.trim() || undefined,
      tone,
      ageOrYears: parseAge(),
      variantIndex: 0,
      headline: copy.headline,
      letter: copy.letter,
      wishes: copy.wishes,
      quote: copy.quote,
      signOff: copy.signOff,
      photos,
    });

    setStep('preview');
  };

  const handleShuffleWords = async () => {
    if (!draft) return;
    setIsShuffling(true);
    const nextSeed = shuffleSeed + 17 + Math.floor(Math.random() * 13);
    setShuffleSeed(nextSeed);

    const copy = await composeGreetingCopy({
      occasion: draft.occasion,
      festivalType: draft.festivalType,
      recipientName: draft.recipientName,
      senderName: draft.senderName,
      memory: draft.memory,
      relationship: draft.relationship,
      tone: draft.tone,
      ageOrYears: draft.ageOrYears,
      seed: nextSeed,
    });

    setDraft((prev) =>
      prev
        ? {
            ...prev,
            headline: copy.headline,
            letter: copy.letter,
            wishes: copy.wishes,
            quote: copy.quote,
            signOff: copy.signOff,
          }
        : prev
    );
    setIsShuffling(false);
  };

  const handleSaveAndShare = async () => {
    if (!draft) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      const syncedDraft: GreetingDraft = { ...draft, artStyle: draft.artStyle || artStyle, photos };
      if (publishedId) {
        await updateGreetingWithToken(publishedId, syncedDraft, publishedPhotoIds);
        setPublishedPhotoIds(photos.map((p) => p.id));
        setDraft(syncedDraft);
        setStep('share');
      } else {
        const { id } = await publishGreeting(syncedDraft);
        setPublishedId(id);
        setPublishedPhotoIds(photos.map((p) => p.id));
        setDraft(syncedDraft);
        setStep('share');
      }
    } catch {
      setSaveError('Could not save your greeting right now. Please check your connection and try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!publishedId) return;
    await deleteGreetingWithToken(publishedId, publishedPhotoIds);
    setPublishedId(null);
    setPublishedPhotoIds([]);
    setDraft(null);
    setPhotos([]);
    setRecipientName('');
    setSenderName('');
    setMemory('');
    setRelationship('');
    setAgeOrYears('');
    setStep('welcome');
  };

  const handleCreateAnother = () => {
    setPublishedId(null);
    setPublishedPhotoIds([]);
    setDraft(null);
    setPhotos([]);
    setRecipientName('');
    setMemory('');
    setAgeOrYears('');
    setStep('occasion');
  };

  // Dedicated shareable recipient route /g/{id}
  if (routeGreetingId) {
    return <GreetingViewer greetingId={routeGreetingId} onSendOneBack={navigateHome} />;
  }

  // Full-bleed scroll-driven 3D story preview
  if (storyPreviewOpen && draft) {
    return (
      <RecipientExperience
        data={{
          occasion: draft.occasion,
          artStyle: draft.artStyle || artStyle,
          festivalType: draft.festivalType,
          customPalette: draft.customPalette,
          customParticle: draft.customParticle,
          recipientName: draft.recipientName,
          senderName: draft.senderName,
          ageOrYears: draft.ageOrYears,
          variantIndex: draft.variantIndex,
          headline: draft.headline,
          letter: draft.letter,
          wishes: draft.wishes,
          quote: draft.quote,
          signOff: draft.signOff,
          photos: photos.map((p) => ({ id: p.id, dataUrl: p.dataUrl, caption: p.caption })),
        }}
        isPreviewMode
        onClosePreview={() => setStoryPreviewOpen(false)}
        onSendOneBack={() => {
          setStoryPreviewOpen(false);
          setStep('occasion');
        }}
      />
    );
  }

  // Full-bleed scroll-driven 3D Welcome gallery
  if (step === 'welcome') {
    return (
      <WelcomeScreen
        artStyle={artStyle}
        onChangeArtStyle={setArtStyle}
        onStart={(presetOccasion) => {
          if (presetOccasion) {
            handleSelectOccasion(presetOccasion);
            setStep('details');
          } else {
            setStep('occasion');
          }
        }}
      />
    );
  }

  const isSolemnActive = occasion === 'memorial';

  return (
    <StudioShell isSolemn={isSolemnActive}>
      {step === 'occasion' ? (
        <OccasionScreen
          selectedOccasion={occasion}
          artStyle={artStyle}
          festivalType={festivalType}
          customPalette={customPalette}
          customParticle={customParticle}
          onSelectOccasion={handleSelectOccasion}
          onSelectArtStyle={setArtStyle}
          onSelectFestival={setFestivalType}
          onSelectCustomPalette={setCustomPalette}
          onSelectCustomParticle={setCustomParticle}
          onBack={() => setStep('welcome')}
          onContinue={() => setStep('details')}
        />
      ) : step === 'details' ? (
        <DetailsScreen
          occasion={occasion}
          festivalType={festivalType}
          customPalette={customPalette}
          customParticle={customParticle}
          recipientName={recipientName}
          senderName={senderName}
          memory={memory}
          relationship={relationship}
          tone={tone}
          ageOrYears={ageOrYears}
          photos={photos}
          onChange={(patch) => {
            if (patch.recipientName !== undefined) setRecipientName(patch.recipientName);
            if (patch.senderName !== undefined) setSenderName(patch.senderName);
            if (patch.memory !== undefined) setMemory(patch.memory);
            if (patch.relationship !== undefined) setRelationship(patch.relationship);
            if (patch.tone !== undefined) setTone(patch.tone);
            if (patch.ageOrYears !== undefined) setAgeOrYears(patch.ageOrYears);
            if (patch.photos !== undefined) setPhotos(patch.photos);
          }}
          onBack={() => setStep('occasion')}
          onCompose={runCompose}
        />
      ) : step === 'composing' ? (
        <ComposingScreen
          occasion={occasion}
          festivalType={festivalType}
          customPalette={customPalette}
          customParticle={customParticle}
          recipientName={recipientName}
        />
      ) : step === 'preview' && draft ? (
        <PreviewScreen
          draft={{ ...draft, photos }}
          isShuffling={isShuffling}
          isSaving={isSaving}
          isEditingExisting={Boolean(publishedId)}
          saveError={saveError}
          onUpdateDraft={(patch) =>
            setDraft((prev) => (prev ? { ...prev, ...patch } : prev))
          }
          onShuffleWords={handleShuffleWords}
          onOpenStoryPreview={() => setStoryPreviewOpen(true)}
          onSaveAndShare={handleSaveAndShare}
          onBack={() => setStep('details')}
        />
      ) : step === 'share' && draft && publishedId ? (
        <ShareScreen
          greetingId={publishedId}
          draft={{ ...draft, photos }}
          onOpenGreeting={() => navigateToGreeting(publishedId)}
          onEdit={() => setStep('preview')}
          onDelete={handleDelete}
          onCreateAnother={handleCreateAnother}
        />
      ) : (
        <OccasionScreen
          selectedOccasion={occasion}
          artStyle={artStyle}
          festivalType={festivalType}
          customPalette={customPalette}
          customParticle={customParticle}
          onSelectOccasion={handleSelectOccasion}
          onSelectArtStyle={setArtStyle}
          onSelectFestival={setFestivalType}
          onSelectCustomPalette={setCustomPalette}
          onSelectCustomParticle={setCustomParticle}
          onBack={() => setStep('welcome')}
          onContinue={() => setStep('details')}
        />
      )}
    </StudioShell>
  );
}
