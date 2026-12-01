export const GLASS_PHOTO_BACKGROUND_IDS = [
  'starsMountains',
  'churchWinter',
  'sunsetGrass',
  'snowMountainHouse',
  'treeReflection',
] as const;

export type GlassPhotoBackgroundId = (typeof GLASS_PHOTO_BACKGROUND_IDS)[number];

export const GLASS_BACKGROUND_IDS = [
  'aurora',
  'sunset',
  'ocean',
  'nightForest',
  ...GLASS_PHOTO_BACKGROUND_IDS,
  'user',
] as const;

export type GlassBackgroundId = (typeof GLASS_BACKGROUND_IDS)[number];
export type GlassGradientId = Exclude<GlassBackgroundId, GlassPhotoBackgroundId | 'user'>;
export type GlassBlurLevel = 'clear' | 'balanced' | 'dense';
export type GlassBackgroundTone = 'light' | 'dark';

export interface GradientBackground {
  id: GlassGradientId;
  colors: readonly [string, string, string];
  locations: readonly [number, number, number];
  brightness: number;
}

export interface BackgroundImageLicense {
  id: GlassPhotoBackgroundId;
  filename: string;
  title: string;
  source: string;
  author: string;
  license: string;
  modifications: string;
  tone: GlassBackgroundTone;
  brightness: number;
  defaultScrim: Readonly<Record<'light' | 'dark', number>>;
}

export const GLASS_BLUR_LEVELS: Record<
  GlassBlurLevel,
  { webBlurPixels: number; nativeIntensity: number }
> = {
  clear: { webBlurPixels: 12, nativeIntensity: 30 },
  balanced: { webBlurPixels: 24, nativeIntensity: 60 },
  dense: { webBlurPixels: 40, nativeIntensity: 90 },
};

export const GLASS_GRADIENTS: readonly GradientBackground[] = [
  {
    id: 'aurora',
    colors: ['#0B2433', '#276F78', '#4B326D'],
    locations: [0, 0.55, 1],
    brightness: 0.36,
  },
  {
    id: 'sunset',
    colors: ['#462246', '#B45268', '#F3A56D'],
    locations: [0, 0.54, 1],
    brightness: 0.52,
  },
  {
    id: 'ocean',
    colors: ['#052341', '#08728A', '#51B9AD'],
    locations: [0, 0.56, 1],
    brightness: 0.32,
  },
  {
    id: 'nightForest',
    colors: ['#071B1C', '#174C3D', '#68704A'],
    locations: [0, 0.58, 1],
    brightness: 0.24,
  },
];

export const GLASS_BACKGROUND_LICENSES: readonly BackgroundImageLicense[] = [
  {
    id: 'starsMountains',
    filename: 'stars-mountains.webp',
    title: 'Stars, Mountains, Night Sky, Summer',
    source: 'https://pixabay.com/photos/stars-mountains-night-sky-summer-5442598/',
    author: 'JoshuaWoroniecki',
    license: 'Pixabay Content License',
    modifications: 'Resized, lightly blurred, converted to WebP.',
    tone: 'dark',
    brightness: 0.16,
    defaultScrim: { light: 60, dark: 45 },
  },
  {
    id: 'churchWinter',
    filename: 'church-winter.webp',
    title: 'Church, Landscape, Winter, Snow',
    source: 'https://pixabay.com/photos/church-landscape-winter-snow-10305658/',
    author: 'ninalozej',
    license: 'Pixabay Content License',
    modifications: 'Resized, lightly blurred, converted to WebP.',
    tone: 'dark',
    brightness: 0.252,
    defaultScrim: { light: 78, dark: 45 },
  },
  {
    id: 'sunsetGrass',
    filename: 'sunset-grass.webp',
    title: 'Sunset, Grass, Nature, Horizon',
    source: 'https://pixabay.com/photos/sunset-grass-nature-horizon-10424010/',
    author: 'Wolfgang_Hasselmann',
    license: 'Pixabay Content License',
    modifications: 'Resized, lightly blurred, converted to WebP.',
    tone: 'light',
    brightness: 0.29,
    defaultScrim: { light: 82, dark: 45 },
  },
  {
    id: 'snowMountainHouse',
    filename: 'snow-mountain-house.webp',
    title: 'Snow, Winter, Mountains, House, Home',
    source: 'https://pixabay.com/photos/snow-winter-mountains-house-home-3373432/',
    author: 'JerzyGórecki',
    license: 'Pixabay Content License',
    modifications: 'Resized, lightly blurred, converted to WebP.',
    tone: 'dark',
    brightness: 0.181,
    defaultScrim: { light: 78, dark: 45 },
  },
  {
    id: 'treeReflection',
    filename: 'tree-reflection.webp',
    title: 'Tree, Reflection, Fog, Water, Nature',
    source: 'https://pixabay.com/photos/tree-reflection-fog-water-nature-7403295/',
    author: 'photoeightyeight',
    license: 'Pixabay Content License',
    modifications: 'Resized, lightly blurred, converted to WebP.',
    tone: 'light',
    brightness: 0.624,
    defaultScrim: { light: 82, dark: 45 },
  },
];

const LEGACY_ARTWORK_BACKGROUNDS: Record<string, GlassGradientId> = {
  artAurora: 'aurora',
  artSunset: 'sunset',
  artOcean: 'ocean',
  artForest: 'nightForest',
};

export function getBackgroundBrightness(background: GlassBackgroundId): number {
  return (
    GLASS_GRADIENTS.find((item) => item.id === background)?.brightness ??
    GLASS_BACKGROUND_LICENSES.find((item) => item.id === background)?.brightness ??
    1
  );
}

export function getMinimumScrimOpacity(brightness: number): number {
  const normalized = Math.min(1, Math.max(0, brightness));
  return Math.min(0.9, 0.7 + normalized * 0.2);
}

export function getEffectiveScrimOpacity(
  imageScrim: number,
  brightness: number,
  minimumOpacity = getMinimumScrimOpacity(brightness),
): number {
  return Math.max(imageScrim / 100, minimumOpacity);
}

export function getImageScrimColor(opacity: number, colorScheme: 'light' | 'dark'): string {
  const channel = colorScheme === 'light' ? '255, 255, 255' : '0, 0, 0';
  return `rgba(${channel}, ${opacity})`;
}

export function normalizeGlassBackgroundId(value: unknown): GlassBackgroundId {
  if (isGlassBackgroundId(value)) return value;
  const legacyBackground =
    typeof value === 'string' ? LEGACY_ARTWORK_BACKGROUNDS[value] : undefined;
  if (legacyBackground) return legacyBackground;
  return 'aurora';
}

export function isGlassBackgroundId(value: unknown): value is GlassBackgroundId {
  return typeof value === 'string' && (GLASS_BACKGROUND_IDS as readonly string[]).includes(value);
}
