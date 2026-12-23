import type {
  CustomPaletteId,
  FestivalType,
  OccasionId,
  ThemeConfig,
  ThemeVariant,
} from '../types';
import { loveTheme } from './love';
import { friendshipTheme } from './friendship';
import { weddingTheme } from './wedding';
import { anniversaryTheme } from './anniversary';
import { birthdayTheme } from './birthday';
import { memorialTheme } from './memorial';
import { newBabyTheme } from './newBaby';
import { graduationTheme } from './graduation';
import { thankYouTheme } from './thankYou';
import { getWellTheme } from './getWell';
import { festivalTheme, festivalVariantMap } from './festival';
import { customPaletteMap, customTheme } from './custom';

export const ALL_THEMES: ThemeConfig[] = [
  loveTheme,
  birthdayTheme,
  weddingTheme,
  anniversaryTheme,
  friendshipTheme,
  memorialTheme,
  newBabyTheme,
  graduationTheme,
  thankYouTheme,
  getWellTheme,
  festivalTheme,
  customTheme,
];

export const THEME_MAP: Record<OccasionId, ThemeConfig> = {
  love: loveTheme,
  friendship: friendshipTheme,
  wedding: weddingTheme,
  anniversary: anniversaryTheme,
  birthday: birthdayTheme,
  memorial: memorialTheme,
  new_baby: newBabyTheme,
  graduation: graduationTheme,
  thank_you: thankYouTheme,
  get_well: getWellTheme,
  festival: festivalTheme,
  custom: customTheme,
};

export function getThemeConfig(occasion: OccasionId): ThemeConfig {
  return THEME_MAP[occasion] ?? loveTheme;
}

export function getThemeVariants(
  occasion: OccasionId,
  festivalType?: FestivalType,
  customPalette?: CustomPaletteId
): ThemeVariant[] {
  const theme = getThemeConfig(occasion);
  if (occasion === 'festival' && festivalType && festivalVariantMap[festivalType]) {
    return festivalVariantMap[festivalType];
  }
  if (occasion === 'custom' && customPalette && customPaletteMap[customPalette]) {
    const picked = customPaletteMap[customPalette];
    return [picked, ...theme.variants.filter((v) => v.id !== picked.id)];
  }
  return theme.variants;
}

export function resolveThemeVariant(
  occasion: OccasionId,
  variantIndex: number,
  festivalType?: FestivalType,
  customPalette?: CustomPaletteId
): ThemeVariant {
  const variants = getThemeVariants(occasion, festivalType, customPalette);
  const safeIndex = ((variantIndex % variants.length) + variants.length) % variants.length;
  return variants[safeIndex];
}
