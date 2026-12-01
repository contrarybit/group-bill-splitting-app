import {
  DEFAULT_THEME_PREFERENCES,
  resolveTheme,
  THEME_FONT_SIZES,
  THEME_LINE_HEIGHTS,
} from './themes';

const BOOTSTRAP_THEMES = Object.fromEntries(
  (['standard', 'glass', 'amoled', 'pub', 'paper'] as const).map((style) => [
    style,
    Object.fromEntries(
      (['light', 'dark'] as const).map((scheme) => [
        scheme,
        Object.fromEntries(
          (['green', 'blue', 'orange', 'pink', 'violet'] as const).map((accent) => [
            accent,
            resolveTheme({ ...DEFAULT_THEME_PREFERENCES, mode: scheme, style, accent }, scheme)
              .variables,
          ]),
        ),
      ]),
    ),
  ]),
);

export const THEME_BOOTSTRAP_SCRIPT = `
(() => {
  const root = document.documentElement;
  let state = {};
  try {
    const stored = window.localStorage.getItem('@chiabill/settings');
    const parsed = stored ? JSON.parse(stored) : null;
    if (parsed && typeof parsed.state === 'object' && parsed.state !== null) {
      state = parsed.state;
    }
  } catch (error) {
    console.error('Unable to read saved theme before first paint.', error);
  }
  const saved = state && typeof state.theme === 'object' && state.theme ? state.theme : {};
  const systemMode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const mode = ['system', 'light', 'dark'].includes(saved.mode) ? saved.mode : 'system';
  const scheme = mode === 'system' ? systemMode : mode;
  const style = ['standard', 'glass', 'amoled', 'pub', 'paper'].includes(saved.style)
    ? saved.style
    : 'standard';
  const accent = ['green', 'blue', 'orange', 'pink', 'violet'].includes(saved.accent)
    ? saved.accent
    : 'green';
  const fontScale = ['normal', 'large', 'xlarge'].includes(saved.fontScale)
    ? saved.fontScale
    : 'normal';
  const reduceEffects =
    saved.glass &&
    typeof saved.glass === 'object' &&
    saved.glass.reduceEffects === true;
  const effectiveStyle =
    (style === 'amoled' && scheme !== 'dark') || (style === 'paper' && scheme !== 'light')
      ? 'standard'
      : style;
  const variables = ${JSON.stringify(BOOTSTRAP_THEMES)};
  const selected = variables[effectiveStyle][scheme][accent];
  Object.entries(selected).forEach(([name, value]) => root.style.setProperty(name, value));
  const scale = { normal: 1, large: 1.125, xlarge: 1.25 }[fontScale];
  Object.entries(${JSON.stringify(THEME_FONT_SIZES)})
    .forEach(([size, pixels]) => root.style.setProperty('--font-size-' + size, (pixels * scale) + 'px'));
  Object.entries(${JSON.stringify(THEME_LINE_HEIGHTS)})
    .forEach(([size, pixels]) => root.style.setProperty('--line-height-' + size, (pixels * scale) + 'px'));
  root.dataset.themeStyle = effectiveStyle;
  root.dataset.themeMode = scheme;
  root.dataset.reducedEffects = String(Boolean(reduceEffects));
  root.style.colorScheme = scheme;
  document.querySelectorAll('meta[name="theme-color"]').forEach((themeColor) => {
    themeColor.setAttribute(
      'content',
      effectiveStyle === 'glass' ? selected['--color-surface-raised'] : selected['--color-app'],
    );
  });
})();
`;
