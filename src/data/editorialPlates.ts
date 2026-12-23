import type { ArtStyleId, FestivalType, OccasionId } from '../types';

export const HERO_TRADITIONAL =
  '/src/assets/images/velora_hero_traditional_1798030570113.jpg';
export const HERO_MODERN =
  '/src/assets/images/velora_hero_modern_1798030571111.jpg';
export const PAPERCUT_GARDEN =
  '/src/assets/images/velora_papercut_garden_1798030746748.jpg';
export const OIL_PAINTING =
  '/src/assets/images/velora_oil_painting_1798030747183.jpg';
export const PAPERCUT_LANDSCAPE =
  '/src/assets/images/velora_papercut_landscape_1798030746957.jpg';
export const PLATE_LOVE =
  '/src/assets/images/velora_love_plate_1798030569820.jpg';
export const PLATE_WEDDING =
  '/src/assets/images/velora_wedding_plate_1798030571562.jpg';
export const PLATE_FESTIVAL =
  '/src/assets/images/velora_festival_plate_1798030571731.jpg';
export const PLATE_MEMORIAL =
  '/src/assets/images/velora_memorial_plate_1798030570886.jpg';

export interface EditorialPlate {
  src: string;
  alt: string;
  objectPosition: string;
  tintOverlay: string;
  caption: string;
  editionLabel: string;
}

export function getHeroPlate(artStyle: ArtStyleId): EditorialPlate {
  if (artStyle === 'paper_art') {
    return {
      src: PAPERCUT_LANDSCAPE,
      alt: 'Layered hand-cut cream, blush, emerald, and gold-foil paper arches framing blooming botanical flowers and a luminous crescent moon',
      objectPosition: 'center center',
      tintOverlay:
        'linear-gradient(180deg, rgba(16,24,20,0.44) 0%, rgba(16,24,20,0.18) 46%, rgba(10,14,12,0.88) 100%)',
      caption: 'Layered cotton paper relief & moonlit florals',
      editionLabel: 'Paper Art Edition',
    };
  }

  if (artStyle === 'oil_painting') {
    return {
      src: OIL_PAINTING,
      alt: 'Classical old master oil painting still life of crimson and ivory roses, pale peonies, antique goblet, and candlelight on dark canvas',
      objectPosition: 'center 32%',
      tintOverlay:
        'linear-gradient(180deg, rgba(18,12,8,0.5) 0%, rgba(18,12,8,0.22) 45%, rgba(12,8,6,0.9) 100%)',
      caption: 'Chiaroscuro oil brushstrokes & museum varnish',
      editionLabel: 'Oil Painting Edition',
    };
  }

  if (artStyle === 'modern') {
    return {
      src: HERO_MODERN,
      alt: 'Architectural still life of matte obsidian plinth, sunlit travertine stone, and brushed champagne-gold ring behind optical glass',
      objectPosition: 'center center',
      tintOverlay:
        'linear-gradient(180deg, rgba(8,9,13,0.48) 0%, rgba(10,11,16,0.22) 45%, rgba(8,9,13,0.86) 100%)',
      caption: 'Obsidian plinth, travertine & brushed gold',
      editionLabel: 'Modern Art Edition',
    };
  }

  return {
    src: HERO_TRADITIONAL,
    alt: 'Burgundy velvet table with deckle-edge ivory cotton paper, antique brass wax seal stamp, gold-leaf pressed roses, and warm candlelight',
    objectPosition: 'center center',
    tintOverlay:
      'linear-gradient(180deg, rgba(16,6,11,0.5) 0%, rgba(22,8,14,0.24) 45%, rgba(12,6,9,0.88) 100%)',
    caption: 'Velvet, wax seal & gold-leaf botanicals',
    editionLabel: 'Traditional Art Edition',
  };
}

export function getEditorialPlate(
  occasion: OccasionId,
  artStyle: ArtStyleId = 'traditional',
  festivalType?: FestivalType
): EditorialPlate {
  // Always keep Memorial serene and unmistakable regardless of art style
  if (occasion === 'memorial') {
    return {
      src: PLATE_MEMORIAL,
      alt: 'Single lit ivory beeswax pillar candle on dark charcoal slate stone beside a white olive branch in quiet silver mist',
      objectPosition: 'center 38%',
      tintOverlay:
        'linear-gradient(180deg, rgba(10,12,15,0.42) 0%, rgba(10,12,15,0.2) 48%, rgba(7,8,10,0.9) 100%)',
      caption: 'Beeswax flame, dark slate & olive branch',
      editionLabel: 'In Quiet Remembrance',
    };
  }

  // Edition overrides for Paper Art & Oil Painting
  if (artStyle === 'paper_art' && (occasion === 'love' || occasion === 'wedding' || occasion === 'new_baby' || occasion === 'thank_you' || occasion === 'get_well' || occasion === 'custom')) {
    return {
      src: occasion === 'new_baby' ? PAPERCUT_LANDSCAPE : PAPERCUT_GARDEN,
      alt: 'Hand-cut layered paper art botanical garden diorama with dusty rose, ivory, and sage blossoms',
      objectPosition: 'center center',
      tintOverlay:
        'linear-gradient(180deg, rgba(24,18,16,0.34) 0%, rgba(24,18,16,0.12) 46%, rgba(18,13,12,0.82) 100%)',
      caption: 'Hand-cut paper relief diorama',
      editionLabel: 'Paper Art Edition',
    };
  }

  if (artStyle === 'oil_painting' && (occasion === 'love' || occasion === 'anniversary' || occasion === 'birthday' || occasion === 'custom' || occasion === 'wedding')) {
    return {
      src: OIL_PAINTING,
      alt: 'Classical old master oil painting still life of crimson roses, peonies, and candlelight',
      objectPosition: 'center 36%',
      tintOverlay:
        'linear-gradient(180deg, rgba(18,11,7,0.42) 0%, rgba(18,11,7,0.16) 46%, rgba(10,6,4,0.88) 100%)',
      caption: 'Old master floral oil painting',
      editionLabel: 'Oil Painting Edition',
    };
  }

  switch (occasion) {
    case 'love':
      return {
        src: PLATE_LOVE,
        alt: 'Heirloom crimson and blush garden roses with delicate gold-leaf flecks resting on dark wine silk',
        objectPosition: 'center 35%',
        tintOverlay:
          'linear-gradient(180deg, rgba(32,7,18,0.45) 0%, rgba(32,7,18,0.25) 50%, rgba(16,4,10,0.88) 100%)',
        caption: 'Crimson heirloom roses & gold leaf',
        editionLabel: artStyle === 'modern' ? 'Nocturne Rose' : 'Atelier Love',
      };
    case 'wedding':
      return {
        src: PLATE_WEDDING,
        alt: 'Handmade ivory cotton envelope liner on pale limestone beside sage olive branch, champagne silk ribbon, and antique gold rings',
        objectPosition: 'center center',
        tintOverlay:
          'linear-gradient(180deg, rgba(246,242,234,0.28) 0%, rgba(246,242,234,0.12) 48%, rgba(28,26,22,0.72) 100%)',
        caption: 'Limestone, cotton paper & champagne silk',
        editionLabel: artStyle === 'modern' ? 'Monolith Vows' : 'Atelier Wedding',
      };
    case 'anniversary':
      return {
        src: artStyle === 'modern' ? HERO_MODERN : PLATE_WEDDING,
        alt:
          artStyle === 'modern'
            ? 'Brushed champagne-gold ring balanced against sunlit travertine and optical glass'
            : 'Champagne silk ribbon and antique gold rings resting on handmade ivory cotton stationery',
        objectPosition: 'center center',
        tintOverlay:
          'linear-gradient(180deg, rgba(8,26,20,0.62) 0%, rgba(10,32,24,0.42) 50%, rgba(5,16,12,0.9) 100%)',
        caption: 'Emerald shadow, cotton rag & antique gold',
        editionLabel: 'Milestone Keepsake',
      };
    case 'festival':
      return {
        src: PLATE_FESTIVAL,
        alt: 'Hand-hammered brass oil lamps glowing softly on deep emerald and royal plum silk with marigold and jasmine buds',
        objectPosition: 'center 42%',
        tintOverlay:
          'linear-gradient(180deg, rgba(16,10,24,0.48) 0%, rgba(16,10,24,0.2) 48%, rgba(10,7,14,0.88) 100%)',
        caption:
          festivalType === 'christmas'
            ? 'Candlelit jewel silk & winter brass'
            : festivalType === 'eid'
              ? 'Warm brass lanterns on emerald silk'
              : festivalType === 'new_year'
                ? 'Champagne glow & midnight silk'
                : 'Hand-hammered brass diyas & marigold',
        editionLabel: 'Seasonal Edition',
      };
    case 'birthday':
      return {
        src: PLATE_FESTIVAL,
        alt: 'Warm golden candlelight glow reflected over royal plum silk and amber bokeh',
        objectPosition: 'center 35%',
        tintOverlay:
          'linear-gradient(180deg, rgba(44,10,36,0.58) 0%, rgba(58,14,44,0.34) 48%, rgba(22,6,18,0.9) 100%)',
        caption: 'Royal plum silk & amber candlelight',
        editionLabel: 'Celebration Folio',
      };
    case 'graduation':
      return {
        src: HERO_MODERN,
        alt: 'Sunlit travertine and brushed gold ring on matte obsidian plinth',
        objectPosition: 'center center',
        tintOverlay:
          'linear-gradient(180deg, rgba(10,18,38,0.68) 0%, rgba(12,24,48,0.46) 50%, rgba(6,11,24,0.92) 100%)',
        caption: 'Obsidian navy, stone & brushed brass',
        editionLabel: 'Honors Edition',
      };
    case 'friendship':
      return {
        src: PAPERCUT_LANDSCAPE,
        alt: 'Layered paper-cut arches and blooming botanicals framing a crescent moon',
        objectPosition: 'center 52%',
        tintOverlay:
          'linear-gradient(180deg, rgba(9,36,42,0.54) 0%, rgba(12,44,48,0.28) 48%, rgba(6,22,26,0.9) 100%)',
        caption: 'Layered paper & warm lanterns',
        editionLabel: 'Kindred Edition',
      };
    case 'new_baby':
      return {
        src: PAPERCUT_GARDEN,
        alt: 'Soft ivory and blush hand-cut paper garden diorama',
        objectPosition: 'center 42%',
        tintOverlay:
          'linear-gradient(180deg, rgba(244,238,228,0.22) 0%, rgba(228,238,244,0.16) 50%, rgba(36,46,56,0.66) 100%)',
        caption: 'Hand-cut cream cotton & soft petals',
        editionLabel: 'First Keepsake',
      };
    case 'thank_you':
    case 'get_well':
      return {
        src: PLATE_WEDDING,
        alt: 'Natural sage olive branch and handmade cotton envelope on warm limestone',
        objectPosition: 'center 50%',
        tintOverlay:
          occasion === 'thank_you'
            ? 'linear-gradient(180deg, rgba(72,34,22,0.52) 0%, rgba(56,28,18,0.32) 48%, rgba(28,14,10,0.84) 100%)'
            : 'linear-gradient(180deg, rgba(16,44,38,0.5) 0%, rgba(14,38,34,0.28) 48%, rgba(8,22,20,0.84) 100%)',
        caption: 'Olive botanical & textured cotton stock',
        editionLabel: occasion === 'thank_you' ? 'Gratitude Folio' : 'Quiet Warmth',
      };
    case 'custom':
    default:
      return {
        src: artStyle === 'modern' ? HERO_MODERN : HERO_TRADITIONAL,
        alt:
          artStyle === 'modern'
            ? 'Architectural still life in obsidian, travertine, and brushed gold'
            : 'Luxury velvet stationery with antique brass wax seal and gold-leaf roses',
        objectPosition: 'center center',
        tintOverlay:
          'linear-gradient(180deg, rgba(14,10,14,0.52) 0%, rgba(14,10,14,0.26) 48%, rgba(8,6,10,0.88) 100%)',
        caption: 'Curated studio stationery',
        editionLabel: 'Bespoke Edition',
      };
  }
}
