import { ACCENTS, type ThemeAccent } from './accents';
import { GLASS_BLUR_LEVELS, type GlassBackgroundId, type GlassBlurLevel } from './backgrounds';

export type ThemeMode = 'system' | 'light' | 'dark';
export type ThemeColorScheme = Exclude<ThemeMode, 'system'>;
export type ThemeStyle = 'standard' | 'glass' | 'amoled' | 'pub' | 'paper';
export type FontScale = 'normal' | 'large' | 'xlarge';

export interface GlassPreferences {
  background: GlassBackgroundId;
  imageScrim: number;
  useBackgroundScrimDefaults: boolean;
  blurLevel: GlassBlurLevel;
  reduceEffects: boolean;
  userImageId: string | null;
  imageBrightness: number;
}

export const DEFAULT_GLASS_PREFERENCES: GlassPreferences = {
  background: 'aurora',
  imageScrim: 75,
  useBackgroundScrimDefaults: true,
  blurLevel: 'balanced',
  reduceEffects: false,
  userImageId: null,
  imageBrightness: 1,
};

export interface ThemePreferences {
  mode: ThemeMode;
  style: ThemeStyle;
  accent: ThemeAccent;
  fontScale: FontScale;
  glass: GlassPreferences;
}

export type ThemePreferencesUpdate = Omit<Partial<ThemePreferences>, 'glass'> & {
  glass?: Partial<GlassPreferences>;
};

interface ThemeBase {
  app: string;
  surface: string;
  surfaceRaised: string;
  textPrimary: string;
  textMuted: string;
  borderLine: string;
  success: string;
  danger: string;
  warning: string;
  successSubtle: string;
  dangerSubtle: string;
  warningSubtle: string;
  inverse: string;
  textOnInverse: string;
  textOnDanger: string;
  overlay: string;
  glassShadow: string;
}

export interface ThemeColors extends ThemeBase {
  accent: string;
  accentText: string;
  onAccent: string;
  accentSubtle: string;
  glassSurface: string;
  glassSurfaceHeavy: string;
  glassBorder: string;
  glassGlow: string;
  glassShadow: string;
}

export interface ResolvedTheme {
  mode: ThemeMode;
  colorScheme: ThemeColorScheme;
  style: ThemeStyle;
  effectiveStyle: ThemeStyle;
  accent: ThemeAccent;
  fontScale: FontScale;
  glass: GlassPreferences;
  hasStyleConflict: boolean;
  colors: ThemeColors;
  variables: Record<string, string>;
}

export const DEFAULT_THEME_PREFERENCES: ThemePreferences = {
  mode: 'system',
  style: 'standard',
  accent: 'green',
  fontScale: 'normal',
  glass: { ...DEFAULT_GLASS_PREFERENCES },
};

const STANDARD_LIGHT: ThemeBase = {
  app: '#F8FAFC',
  surface: '#F8FAFC',
  surfaceRaised: '#FFFFFF',
  textPrimary: '#0F172A',
  textMuted: '#64748B',
  borderLine: '#E2E8F0',
  success: '#166534',
  danger: '#7F1D1D',
  warning: '#78350F',
  successSubtle: 'rgba(21, 128, 61, 0.10)',
  dangerSubtle: 'rgba(185, 28, 28, 0.10)',
  warningSubtle: 'rgba(180, 83, 9, 0.10)',
  inverse: '#0F172A',
  textOnInverse: '#F8FAFC',
  textOnDanger: '#FFFFFF',
  overlay: 'rgba(15, 23, 42, 0.50)',
  glassShadow: 'rgba(15, 23, 42, 0.10)',
};

const STANDARD_DARK: ThemeBase = {
  app: '#020617',
  surface: '#020617',
  surfaceRaised: '#0F172A',
  textPrimary: '#F8FAFC',
  textMuted: '#94A3B8',
  borderLine: '#1E293B',
  success: '#4ADE80',
  danger: '#FDA4AF',
  warning: '#FBBF24',
  successSubtle: 'rgba(74, 222, 128, 0.14)',
  dangerSubtle: 'rgba(248, 113, 113, 0.14)',
  warningSubtle: 'rgba(251, 191, 36, 0.14)',
  inverse: '#F8FAFC',
  textOnInverse: '#0F172A',
  textOnDanger: '#450A0A',
  overlay: 'rgba(0, 0, 0, 0.64)',
  glassShadow: 'rgba(0, 0, 0, 0.28)',
};

const THEME_BASES: Record<ThemeStyle, Partial<Record<ThemeColorScheme, ThemeBase>>> = {
  standard: {
    light: STANDARD_LIGHT,
    dark: STANDARD_DARK,
  },
  glass: {
    light: STANDARD_LIGHT,
    dark: STANDARD_DARK,
  },
  amoled: {
    dark: {
      ...STANDARD_DARK,
      app: '#000000',
      surface: '#000000',
      surfaceRaised: '#0A0A0A',
      borderLine: '#27272A',
    },
  },
  pub: {
    light: {
      ...STANDARD_LIGHT,
      app: '#F7EFE1',
      surface: '#F1E7D5',
      surfaceRaised: '#FFF8EC',
      textPrimary: '#392B1D',
      textMuted: '#6A5742',
      borderLine: '#D6C1A3',
      inverse: '#392B1D',
      textOnInverse: '#FFF8EC',
    },
    dark: {
      ...STANDARD_DARK,
      app: '#1C140E',
      surface: '#271B12',
      surfaceRaised: '#332315',
      textPrimary: '#F7EAD6',
      textMuted: '#C8B89E',
      borderLine: '#59442F',
      inverse: '#F7EAD6',
      textOnInverse: '#1C140E',
    },
  },
  paper: {
    light: {
      ...STANDARD_LIGHT,
      app: '#F5F0E6',
      surface: '#F0EBDD',
      surfaceRaised: '#FFFDF7',
      textPrimary: '#2B261F',
      textMuted: '#655E52',
      borderLine: '#D9D0C2',
      inverse: '#2B261F',
      textOnInverse: '#FFFDF7',
    },
  },
};

export const THEME_FONT_SIZES: Record<string, number> = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
  '6xl': 60,
};

export const THEME_LINE_HEIGHTS: Record<string, number> = {
  xs: 16,
  sm: 20,
  base: 24,
  lg: 28,
  xl: 28,
  '2xl': 32,
  '3xl': 36,
  '4xl': 40,
  '5xl': 48,
  '6xl': 60,
};

export const THEME_FONT_SCALE_FACTOR: Record<FontScale, number> = {
  normal: 1,
  large: 1.125,
  xlarge: 1.25,
};

export function resolveTheme(
  preferences: ThemePreferences,
  systemColorScheme: ThemeColorScheme,
): ResolvedTheme {
  const colorScheme = preferences.mode === 'system' ? systemColorScheme : preferences.mode;
  const hasStyleConflict =
    (preferences.style === 'amoled' && colorScheme !== 'dark') ||
    (preferences.style === 'paper' && colorScheme !== 'light');
  const effectiveStyle = hasStyleConflict ? 'standard' : preferences.style;
  const base = THEME_BASES[effectiveStyle][colorScheme];

  if (!base) {
    throw new Error(`Missing ${effectiveStyle} theme for ${colorScheme} mode`);
  }

  const accent = ACCENTS[preferences.accent][colorScheme];
  const glassSurface = colorScheme === 'dark' ? 'rgba(0, 0, 0, 0.26)' : 'rgba(255, 255, 255, 0.26)';
  const glassSurfaceHeavy =
    colorScheme === 'dark' ? 'rgba(0, 0, 0, 0.34)' : 'rgba(255, 255, 255, 0.34)';
  const colors: ThemeColors = {
    ...base,
    app: effectiveStyle === 'glass' ? 'transparent' : base.app,
    textMuted:
      effectiveStyle === 'glass'
        ? colorScheme === 'dark'
          ? '#E2E8F0'
          : '#334155'
        : base.textMuted,
    successSubtle:
      effectiveStyle === 'glass'
        ? colorScheme === 'dark'
          ? '#173C2A'
          : '#E6F4EA'
        : base.successSubtle,
    dangerSubtle:
      effectiveStyle === 'glass'
        ? colorScheme === 'dark'
          ? '#4C1D25'
          : '#FCE8E8'
        : base.dangerSubtle,
    warningSubtle:
      effectiveStyle === 'glass'
        ? colorScheme === 'dark'
          ? '#49340D'
          : '#FFF3D6'
        : base.warningSubtle,
    accent: accent.accent,
    accentText: accent.accentText,
    onAccent: accent.onAccent,
    accentSubtle: accent.accentSubtle,
    glassSurface,
    glassSurfaceHeavy,
    glassBorder: 'rgba(255, 255, 255, 0.25)',
    glassGlow: accent.glassGlow,
    glassShadow: base.glassShadow,
  };
  const variables: Record<string, string> = {
    '--color-app': colors.app,
    '--color-surface': colors.surface,
    '--color-surface-raised': colors.surfaceRaised,
    '--color-text-primary': colors.textPrimary,
    '--color-text-muted': colors.textMuted,
    '--color-border-line': colors.borderLine,
    '--color-accent': colors.accent,
    '--color-accent-text': colors.accentText,
    '--color-text-on-accent': colors.onAccent,
    '--color-success': colors.success,
    '--color-danger': colors.danger,
    '--color-warning': colors.warning,
    '--color-success-subtle': colors.successSubtle,
    '--color-danger-subtle': colors.dangerSubtle,
    '--color-warning-subtle': colors.warningSubtle,
    '--color-accent-subtle': colors.accentSubtle,
    '--color-inverse': colors.inverse,
    '--color-text-on-inverse': colors.textOnInverse,
    '--color-text-on-danger': colors.textOnDanger,
    '--color-overlay': colors.overlay,
    '--color-glass-surface': colors.glassSurface,
    '--color-glass-surface-heavy': colors.glassSurfaceHeavy,
    '--color-glass-border': colors.glassBorder,
    '--color-glass-glow': colors.glassGlow,
    '--color-glass-shadow': colors.glassShadow,
    '--glass-blur': `${GLASS_BLUR_LEVELS[preferences.glass.blurLevel].webBlurPixels}px`,
    '--glass-saturate': '160%',
    '--font-scale': String(THEME_FONT_SCALE_FACTOR[preferences.fontScale]),
  };

  const scale = THEME_FONT_SCALE_FACTOR[preferences.fontScale];
  for (const [size, pixels] of Object.entries(THEME_FONT_SIZES)) {
    const lineHeight = THEME_LINE_HEIGHTS[size];
    if (lineHeight === undefined) {
      throw new Error(`Missing line height for ${size}`);
    }
    variables[`--font-size-${size}`] = `${pixels * scale}px`;
    variables[`--line-height-${size}`] = `${lineHeight * scale}px`;
  }

  return {
    mode: preferences.mode,
    colorScheme,
    style: preferences.style,
    effectiveStyle,
    accent: preferences.accent,
    fontScale: preferences.fontScale,
    glass: preferences.glass,
    hasStyleConflict,
    colors,
    variables,
  };
}
