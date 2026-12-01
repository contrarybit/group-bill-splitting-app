import { DEFAULT_THEME_PREFERENCES, resolveTheme } from './themes';
import { GLASS_BLUR_LEVELS, normalizeGlassBackgroundId } from './backgrounds';

describe('resolveTheme', () => {
  it('follows system color changes when mode is system', () => {
    expect(resolveTheme(DEFAULT_THEME_PREFERENCES, 'light').colorScheme).toBe('light');
    expect(resolveTheme(DEFAULT_THEME_PREFERENCES, 'dark').colorScheme).toBe('dark');
  });

  it('uses the standard palette when the selected style conflicts with the mode', () => {
    const amoledLight = resolveTheme(
      { ...DEFAULT_THEME_PREFERENCES, mode: 'light', style: 'amoled' },
      'dark',
    );
    const paperDark = resolveTheme(
      { ...DEFAULT_THEME_PREFERENCES, mode: 'dark', style: 'paper' },
      'light',
    );

    expect(amoledLight).toMatchObject({
      style: 'amoled',
      effectiveStyle: 'standard',
      colorScheme: 'light',
      hasStyleConflict: true,
    });
    expect(paperDark).toMatchObject({
      style: 'paper',
      effectiveStyle: 'standard',
      colorScheme: 'dark',
      hasStyleConflict: true,
    });
  });

  it('applies the selected font scale to all semantic font sizes', () => {
    const normal = resolveTheme(DEFAULT_THEME_PREFERENCES, 'light');
    const large = resolveTheme({ ...DEFAULT_THEME_PREFERENCES, fontScale: 'large' }, 'light');

    expect(normal.variables['--font-size-base']).toBe('16px');
    expect(large.variables['--font-size-base']).toBe('18px');
    expect(large.variables['--line-height-base']).toBe('27px');
  });

  it('resolves all glass blur presets to the requested web and native intensities', () => {
    expect(GLASS_BLUR_LEVELS.clear).toEqual({ webBlurPixels: 12, nativeIntensity: 30 });
    expect(GLASS_BLUR_LEVELS.balanced).toEqual({ webBlurPixels: 24, nativeIntensity: 60 });
    expect(GLASS_BLUR_LEVELS.dense).toEqual({ webBlurPixels: 40, nativeIntensity: 90 });

    for (const [level, pixels] of [
      ['clear', 12],
      ['balanced', 24],
      ['dense', 40],
    ] as const) {
      const theme = resolveTheme(
        {
          ...DEFAULT_THEME_PREFERENCES,
          style: 'glass',
          glass: { ...DEFAULT_THEME_PREFERENCES.glass, blurLevel: level },
        },
        'light',
      );
      expect(theme.variables['--glass-blur']).toBe(`${pixels}px`);
    }
  });

  it('migrates formerly bundled artwork backgrounds to their gradient presets', () => {
    expect(normalizeGlassBackgroundId('artOcean')).toBe('ocean');
    expect(normalizeGlassBackgroundId('invalid')).toBe('aurora');
  });
});
