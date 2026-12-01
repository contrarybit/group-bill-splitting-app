import { useEffect, useMemo, useRef, type ComponentRef, type ReactNode } from 'react';
import { vars } from 'nativewind';
import { Platform, View, useColorScheme } from 'react-native';
import { useSettingsStore } from '@/store/settings';
import { BackgroundLayer } from './BackgroundLayer';
import { BackgroundTargetContext } from './BackgroundTargetContext';
import { ThemeContext } from './ThemeContext';
import { resolveTheme } from './themes';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const backgroundTargetRef = useRef<ComponentRef<typeof View>>(null);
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
    root.dataset.reducedEffects = String(theme.glass.reduceEffects);
    Object.entries(theme.variables).forEach(([name, value]) => {
      root.style.setProperty(name, value);
    });
    root.dataset.themeStyle = theme.effectiveStyle;
    root.dataset.themeMode = theme.colorScheme;
    root.style.colorScheme = theme.colorScheme;
    root.style.backgroundColor =
      theme.effectiveStyle === 'glass' ? theme.colors.surfaceRaised : theme.colors.app;
    document.querySelectorAll('meta[name="theme-color"]').forEach((themeColor) => {
      themeColor.setAttribute(
        'content',
        theme.effectiveStyle === 'glass' ? theme.colors.surfaceRaised : theme.colors.app,
      );
    });
  }, [theme]);

  return (
    <ThemeContext.Provider value={theme}>
      <BackgroundTargetContext.Provider value={backgroundTargetRef}>
        <View
          nativeID="theme-root"
          className="flex-1 bg-app"
          style={[{ position: 'relative' }, vars(theme.variables)]}
        >
          {theme.effectiveStyle === 'glass' ? (
            <BackgroundLayer targetRef={backgroundTargetRef} />
          ) : null}
          <View className="flex-1 bg-app">{children}</View>
        </View>
      </BackgroundTargetContext.Provider>
    </ThemeContext.Provider>
  );
}
