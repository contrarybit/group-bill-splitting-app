import { useEffect, useMemo, type ReactNode } from 'react';
import { vars } from 'nativewind';
import { Platform, View, useColorScheme } from 'react-native';
import { useSettingsStore } from '@/store/settings';
import { ThemeContext } from './ThemeContext';
import { resolveTheme } from './themes';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const preferences = useSettingsStore((state) => state.theme);
  const systemColorScheme = useColorScheme() ?? 'light';
  const theme = useMemo(
    () => resolveTheme(preferences, systemColorScheme),
    [preferences, systemColorScheme],
  );

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return;
    }

    const root = document.documentElement;
    Object.entries(theme.variables).forEach(([name, value]) => {
      root.style.setProperty(name, value);
    });
    root.dataset.themeStyle = theme.effectiveStyle;
    root.dataset.themeMode = theme.colorScheme;
    root.style.colorScheme = theme.colorScheme;
    root.style.backgroundColor = theme.colors.app;
    document.querySelectorAll('meta[name="theme-color"]').forEach((themeColor) => {
      themeColor.setAttribute('content', theme.colors.app);
    });
  }, [theme]);

  return (
    <ThemeContext.Provider value={theme}>
      <View nativeID="theme-root" className="flex-1 bg-app" style={vars(theme.variables)}>
        {children}
      </View>
    </ThemeContext.Provider>
  );
}
