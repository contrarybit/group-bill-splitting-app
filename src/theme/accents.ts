import type { ThemeColorScheme } from './themes';

export type ThemeAccent = 'green' | 'blue' | 'orange' | 'pink' | 'violet';

interface AccentColors {
  accent: string;
  accentText: string;
  onAccent: string;
  accentSubtle: string;
  glassGlow: string;
}

export const ACCENTS: Record<ThemeAccent, Record<ThemeColorScheme, AccentColors>> = {
  green: {
    light: {
      accent: '#047857',
      accentText: '#064E3B',
      onAccent: '#FFFFFF',
      accentSubtle: 'rgba(4, 120, 87, 0.10)',
      glassGlow: 'rgba(4, 120, 87, 0.18)',
    },
    dark: {
      accent: '#34D399',
      accentText: '#34D399',
      onAccent: '#064E3B',
      accentSubtle: 'rgba(52, 211, 153, 0.10)',
      glassGlow: 'rgba(52, 211, 153, 0.18)',
    },
  },
  blue: {
    light: {
      accent: '#1D4ED8',
      accentText: '#1E3A8A',
      onAccent: '#FFFFFF',
      accentSubtle: 'rgba(29, 78, 216, 0.10)',
      glassGlow: 'rgba(29, 78, 216, 0.18)',
    },
    dark: {
      accent: '#60A5FA',
      accentText: '#60A5FA',
      onAccent: '#172554',
      accentSubtle: 'rgba(96, 165, 250, 0.10)',
      glassGlow: 'rgba(96, 165, 250, 0.18)',
    },
  },
  orange: {
    light: {
      accent: '#C2410C',
      accentText: '#7C2D12',
      onAccent: '#FFFFFF',
      accentSubtle: 'rgba(194, 65, 12, 0.10)',
      glassGlow: 'rgba(194, 65, 12, 0.18)',
    },
    dark: {
      accent: '#FDBA74',
      accentText: '#FDBA74',
      onAccent: '#431407',
      accentSubtle: 'rgba(253, 186, 116, 0.10)',
      glassGlow: 'rgba(253, 186, 116, 0.18)',
    },
  },
  pink: {
    light: {
      accent: '#BE185D',
      accentText: '#831843',
      onAccent: '#FFFFFF',
      accentSubtle: 'rgba(190, 24, 93, 0.10)',
      glassGlow: 'rgba(190, 24, 93, 0.18)',
    },
    dark: {
      accent: '#F472B6',
      accentText: '#F472B6',
      onAccent: '#500724',
      accentSubtle: 'rgba(244, 114, 182, 0.10)',
      glassGlow: 'rgba(244, 114, 182, 0.18)',
    },
  },
  violet: {
    light: {
      accent: '#6D28D9',
      accentText: '#4C1D95',
      onAccent: '#FFFFFF',
      accentSubtle: 'rgba(109, 40, 217, 0.10)',
      glassGlow: 'rgba(109, 40, 217, 0.18)',
    },
    dark: {
      accent: '#A78BFA',
      accentText: '#A78BFA',
      onAccent: '#2E1065',
      accentSubtle: 'rgba(167, 139, 250, 0.10)',
      glassGlow: 'rgba(167, 139, 250, 0.18)',
    },
  },
};
