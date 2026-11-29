import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_ROUNDING, DEFAULT_SERVICE_BP, DEFAULT_VAT_BP } from '@/constants/defaults';
import type { Bp, RoundingConfig, RoundingMode, RoundingUnit } from '@/types';
import { createSafeJSONStorage } from './storage';

export const SETTINGS_STORAGE_KEY = '@chiabill/settings';
export const SETTINGS_STORAGE_VERSION = 2;

export interface PersistedSettingsData {
  defaultPayerId?: string;
  rounding: RoundingConfig;
  defaultVatBp: Bp;
  defaultServiceBp: Bp;
  defaultAllAssignees: boolean;
  hasSeenOnboarding: boolean;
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
}

const VALID_UNITS = new Set<RoundingUnit>([0, 1000, 5000, 10000]);
const VALID_MODES = new Set<RoundingMode>(['nearest', 'up', 'down']);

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

  return {
    defaultPayerId: typeof raw.defaultPayerId === 'string' ? raw.defaultPayerId : undefined,
    rounding,
    defaultVatBp: isValidBp(raw.defaultVatBp) ? raw.defaultVatBp : DEFAULT_VAT_BP,
    defaultServiceBp: isValidBp(raw.defaultServiceBp) ? raw.defaultServiceBp : DEFAULT_SERVICE_BP,
    defaultAllAssignees:
      typeof raw.defaultAllAssignees === 'boolean' ? raw.defaultAllAssignees : true,
    hasSeenOnboarding: typeof raw.hasSeenOnboarding === 'boolean' ? raw.hasSeenOnboarding : false,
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
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setDefaultPayerId: (defaultPayerId) => set({ defaultPayerId }),
      setRounding: (rounding) => set({ rounding }),
      setDefaultVatBp: (defaultVatBp) => set({ defaultVatBp }),
      setDefaultServiceBp: (defaultServiceBp) => set({ defaultServiceBp }),
      setDefaultAllAssignees: (defaultAllAssignees) => set({ defaultAllAssignees }),
      setHasSeenOnboarding: (hasSeenOnboarding) => set({ hasSeenOnboarding }),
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
      }),
      migrate: migrateSettingsState,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
