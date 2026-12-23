export type OccasionId =
  | 'love'
  | 'friendship'
  | 'wedding'
  | 'anniversary'
  | 'birthday'
  | 'memorial'
  | 'new_baby'
  | 'graduation'
  | 'thank_you'
  | 'get_well'
  | 'festival'
  | 'custom';

export type ToneId = 'heartfelt' | 'playful' | 'poetic' | 'formal';

export type FestivalType = 'christmas' | 'new_year' | 'diwali' | 'eid';

export type CustomPaletteId =
  | 'obsidian_gold'
  | 'twilight_pearl'
  | 'emerald_ivory'
  | 'burgundy_rose';

export type CustomParticleId = 'gold_dust' | 'petals' | 'stars' | 'lanterns';

export type ArtStyleId = 'traditional' | 'modern' | 'paper_art' | 'oil_painting';

export interface WishItem {
  title: string;
  body: string;
}

export interface GreetingPhotoRecord {
  id: string;
  greetingId: string;
  order: number;
  mimeType: 'image/jpeg' | 'image/webp';
  dataUrl: string;
  caption?: string;
  width: number;
  height: number;
}

export interface GreetingDraft {
  occasion: OccasionId;
  artStyle?: ArtStyleId;
  festivalType?: FestivalType;
  customPalette?: CustomPaletteId;
  customParticle?: CustomParticleId;
  recipientName: string;
  senderName: string;
  memory?: string;
  relationship?: string;
  tone: ToneId;
  ageOrYears?: number;
  variantIndex: number;
  headline: string;
  letter: string;
  wishes: [WishItem, WishItem, WishItem];
  quote: string;
  signOff: string;
  photos: Array<{
    id: string;
    dataUrl: string;
    mimeType: 'image/jpeg' | 'image/webp';
    width: number;
    height: number;
    caption?: string;
  }>;
}

export interface SavedGreeting {
  id: string;
  occasion: OccasionId;
  artStyle?: ArtStyleId;
  festivalType?: FestivalType;
  customPalette?: CustomPaletteId;
  customParticle?: CustomParticleId;
  recipientName: string;
  senderName: string;
  memory?: string;
  relationship?: string;
  tone: ToneId;
  ageOrYears?: number;
  variantIndex: number;
  headline: string;
  letter: string;
  wishes: [WishItem, WishItem, WishItem];
  quote: string;
  signOff: string;
  photoIds: string[];
  editTokenHash: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ThemeVariant {
  id: string;
  name: string;
  backgroundCss: string;
  surfaceCss: string;
  accentHex: string;
  accentSoftHex: string;
  textPrimary: string;
  textMuted: string;
  envelopeBase: string;
  envelopeFlap: string;
  envelopeInner: string;
  sealColor: string;
  qrDark: string;
  qrLight: string;
  isLightSurface?: boolean;
}

export interface ThemeConfig {
  id: OccasionId;
  label: string;
  shortTag: string;
  description: string;
  displayFont: string;
  bodyFont: string;
  accentFont?: string;
  /** Strictly false for Memorial so zero confetti/party effects ever fire */
  allowCelebration: boolean;
  /** Quiet solemn pacing & audio for Memorial */
  isSolemn: boolean;
  defaultTone: ToneId;
  relationships: string[];
  ageLabel?: string;
  agePlaceholder?: string;
  finaleLabel: string;
  envelopeLabel: string;
  variants: ThemeVariant[];
  musicNotes: number[];
  musicTempoMs: number;
}
