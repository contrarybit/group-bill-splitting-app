import { createContext } from 'react';
import { DEFAULT_THEME_PREFERENCES, resolveTheme, type ResolvedTheme } from './themes';

export const ThemeContext = createContext<ResolvedTheme>(
  resolveTheme(DEFAULT_THEME_PREFERENCES, 'light'),
);
