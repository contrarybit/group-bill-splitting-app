import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_ROUNDING, DEFAULT_SERVICE_BP, DEFAULT_VAT_BP } from '@/constants/defaults';
import {
  DEFAULT_THEME_PREFERENCES,
  DEFAULT_GLASS_PREFERENCES,
  type FontScale,
  type GlassPreferences,
  type ThemeMode,
  type ThemePreferences,
  type ThemePreferencesUpdate,
  type ThemeStyle,
} from '@/theme/themes';
import { normalizeGlassBackgroundId, type GlassBlurLevel } from '@/theme/backgrounds';
import type { ThemeAccent } from '@/theme/accents';
import type { Bp, RoundingConfig, RoundingMode, RoundingUnit } from '@/types';
import { createSafeJSONStorage } from './storage';

export const SETTINGS_STORAGE_KEY = '@chiabill/settings';
export const SETTINGS_STORAGE_VERSION = 5;

export interface PersistedSettingsData {
  defaultPayerId?: string;
  rounding: RoundingConfig;
  defaultVatBp: Bp;
  defaultServiceBp: Bp;
  defaultAllAssignees: boolean;
  hasSeenOnboarding: boolean;
  theme: ThemePreferences;
}

interface SettingsState extends PersistedSettingsData {
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setDefaultPayerId: (id: string | undefined) => void;
  setRounding: (rounding: RoundingConfig) => void;
  setDefaultVatBp: (bp: Bp) => void;
  setDefaultServiceBp: (bp: Bp) => void;
  setDefaultAllAssignees: (enabled: boolean) => void;
  setHasSeenOnboarding: (seen: boolean) => void;
  setTheme: (theme: ThemePreferencesUpdate) => void;
}

const VALID_UNITS = new Set<RoundingUnit>([0, 1000, 5000, 10000]);
const VALID_MODES = new Set<RoundingMode>(['nearest', 'up', 'down']);
const VALID_THEME_MODES = new Set<ThemeMode>(['system', 'light', 'dark']);
const VALID_THEME_STYLES = new Set<ThemeStyle>(['standard', 'glass', 'amoled', 'pub', 'paper']);
const VALID_THEME_ACCENTS = new Set<ThemeAccent>(['green', 'blue', 'orange', 'pink', 'violet']);
const VALID_FONT_SCALES = new Set<FontScale>(['normal', 'large', 'xlarge']);
const VALID_GLASS_BLUR_LEVELS = new Set<GlassBlurLevel>(['clear', 'balanced', 'dense']);

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null;
}

function isValidBp(val: unknown): val is Bp {
  return typeof val === 'number' && Number.isSafeInteger(val) && val >= 0 && val <= 10_000;
}

/**
 * Validates untrusted settings data from AsyncStorage and falls back to defaults.
 */
export function validateSettingsState(raw: unknown): PersistedSettingsData {
  const fallback: PersistedSettingsData = {
    defaultPayerId: undefined,
    rounding: { ...DEFAULT_ROUNDING },
    defaultVatBp: DEFAULT_VAT_BP,
    defaultServiceBp: DEFAULT_SERVICE_BP,
    defaultAllAssignees: true,
    hasSeenOnboarding: false,
    theme: { ...DEFAULT_THEME_PREFERENCES },
  };

  if (!isRecord(raw)) {
    return fallback;
  }

  let rounding: RoundingConfig = { ...DEFAULT_ROUNDING };
  if (isRecord(raw.rounding)) {
    const unit = raw.rounding.unit as RoundingUnit;
    const mode = raw.rounding.mode as RoundingMode;
    if (VALID_UNITS.has(unit) && VALID_MODES.has(mode)) {
      rounding = { unit, mode };
    }
  }

  const rawTheme = isRecord(raw.theme) ? raw.theme : {};
  const rawGlass = isRecord(rawTheme.glass) ? rawTheme.glass : {};
  const userImageId =
    typeof rawGlass.userImageId === 'string' && /^[a-z0-9-]+$/i.test(rawGlass.userImageId)
      ? rawGlass.userImageId
      : null;
  const imageScrim =
    typeof rawGlass.imageScrim === 'number' &&
    Number.isInteger(rawGlass.imageScrim) &&
    rawGlass.imageScrim >= 20 &&
    rawGlass.imageScrim <= 95
      ? rawGlass.imageScrim
      : DEFAULT_GLASS_PREFERENCES.imageScrim;
  const useBackgroundScrimDefaults =
    typeof rawGlass.useBackgroundScrimDefaults === 'boolean'
      ? rawGlass.useBackgroundScrimDefaults
      : imageScrim === DEFAULT_GLASS_PREFERENCES.imageScrim;
  const legacyBlurIntensity =
    typeof rawGlass.blurIntensity === 'number' &&
    Number.isFinite(rawGlass.blurIntensity) &&
    rawGlass.blurIntensity >= 0 &&
    rawGlass.blurIntensity <= 100
      ? rawGlass.blurIntensity
      : null;
  const blurLevel = VALID_GLASS_BLUR_LEVELS.has(rawGlass.blurLevel as GlassBlurLevel)
    ? (rawGlass.blurLevel as GlassBlurLevel)
    : legacyBlurIntensity === null
      ? DEFAULT_GLASS_PREFERENCES.blurLevel
      : legacyBlurIntensity <= 45
        ? 'clear'
        : legacyBlurIntensity <= 75
          ? 'balanced'
          : 'dense';
  const reduceEffects =
    typeof rawGlass.reduceEffects === 'boolean'
      ? rawGlass.reduceEffects
      : DEFAULT_GLASS_PREFERENCES.reduceEffects;
  const imageBrightness =
    typeof rawGlass.imageBrightness === 'number' &&
    Number.isFinite(rawGlass.imageBrightness) &&
    rawGlass.imageBrightness >= 0 &&
    rawGlass.imageBrightness <= 1
      ? rawGlass.imageBrightness
      : DEFAULT_GLASS_PREFERENCES.imageBrightness;
  const background = normalizeGlassBackgroundId(rawGlass.background);
  const glass: GlassPreferences = {
    background: background === 'user' && !userImageId ? 'aurora' : background,
    imageScrim,
    useBackgroundScrimDefaults,
    blurLevel,
    reduceEffects,
    userImageId,
    imageBrightness,
  };

  return {
    defaultPayerId: typeof raw.defaultPayerId === 'string' ? raw.defaultPayerId : undefined,
    rounding,
    defaultVatBp: isValidBp(raw.defaultVatBp) ? raw.defaultVatBp : DEFAULT_VAT_BP,
    defaultServiceBp: isValidBp(raw.defaultServiceBp) ? raw.defaultServiceBp : DEFAULT_SERVICE_BP,
    defaultAllAssignees:
      typeof raw.defaultAllAssignees === 'boolean' ? raw.defaultAllAssignees : true,
    hasSeenOnboarding: typeof raw.hasSeenOnboarding === 'boolean' ? raw.hasSeenOnboarding : false,
    theme: {
      mode: VALID_THEME_MODES.has(rawTheme.mode as ThemeMode)
        ? (rawTheme.mode as ThemeMode)
        : DEFAULT_THEME_PREFERENCES.mode,
      style: VALID_THEME_STYLES.has(rawTheme.style as ThemeStyle)
        ? (rawTheme.style as ThemeStyle)
        : DEFAULT_THEME_PREFERENCES.style,
      accent: VALID_THEME_ACCENTS.has(rawTheme.accent as ThemeAccent)
        ? (rawTheme.accent as ThemeAccent)
        : DEFAULT_THEME_PREFERENCES.accent,
      fontScale: VALID_FONT_SCALES.has(rawTheme.fontScale as FontScale)
        ? (rawTheme.fontScale as FontScale)
        : DEFAULT_THEME_PREFERENCES.fontScale,
      glass,
    },
  };
}

export function migrateSettingsState(raw: unknown, _version: number): PersistedSettingsData {
  return validateSettingsState(raw);
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      defaultPayerId: undefined,
      rounding: { ...DEFAULT_ROUNDING },
      defaultVatBp: DEFAULT_VAT_BP,
      defaultServiceBp: DEFAULT_SERVICE_BP,
      defaultAllAssignees: true,
      hasSeenOnboarding: false,
      theme: { ...DEFAULT_THEME_PREFERENCES },
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setDefaultPayerId: (defaultPayerId) => set({ defaultPayerId }),
      setRounding: (rounding) => set({ rounding }),
      setDefaultVatBp: (defaultVatBp) => set({ defaultVatBp }),
      setDefaultServiceBp: (defaultServiceBp) => set({ defaultServiceBp }),
      setDefaultAllAssignees: (defaultAllAssignees) => set({ defaultAllAssignees }),
      setHasSeenOnboarding: (hasSeenOnboarding) => set({ hasSeenOnboarding }),
      setTheme: (theme) =>
        set((state) => ({
          theme: {
            ...state.theme,
            ...theme,
            glass: theme.glass ? { ...state.theme.glass, ...theme.glass } : state.theme.glass,
          },
        })),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      version: SETTINGS_STORAGE_VERSION,
      storage: createSafeJSONStorage<PersistedSettingsData>(),
      partialize: (state) => ({
        defaultPayerId: state.defaultPayerId,
        rounding: state.rounding,
        defaultVatBp: state.defaultVatBp,
        defaultServiceBp: state.defaultServiceBp,
        defaultAllAssignees: state.defaultAllAssignees,
        hasSeenOnboarding: state.hasSeenOnboarding,
        theme: state.theme,
      }),
      migrate: migrateSettingsState,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
