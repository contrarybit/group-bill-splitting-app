import { ACCENTS } from './accents';
import { resolveTheme, type ThemeColorScheme, type ThemeStyle } from './themes';

const STYLES: readonly ThemeStyle[] = ['standard', 'glass', 'amoled', 'pub', 'paper'];
const SCHEMES: readonly ThemeColorScheme[] = ['light', 'dark'];

function rgb(color: string): [number, number, number, number] {
  const hexMatch = /^#([0-9a-f]{6})$/i.exec(color);
  if (hexMatch?.[1]) {
    const value = hexMatch[1];
    return [
      Number.parseInt(value.slice(0, 2), 16),
      Number.parseInt(value.slice(2, 4), 16),
      Number.parseInt(value.slice(4, 6), 16),
      1,
    ];
  }

  const rgbaMatch = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/.exec(color);
  if (!rgbaMatch) {
    throw new Error(`Unsupported test color ${color}`);
  }
  return [Number(rgbaMatch[1]), Number(rgbaMatch[2]), Number(rgbaMatch[3]), Number(rgbaMatch[4])];
}

function composite(foreground: string, background: string): string {
  const [fr, fg, fb, alpha] = rgb(foreground);
  const [br, bg, bb] = rgb(background);
  const channel = (front: number, back: number) => Math.round(front * alpha + back * (1 - alpha));
  return `#${[channel(fr, br), channel(fg, bg), channel(fb, bb)]
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`;
}

function luminance(color: string): number {
  const [red, green, blue] = rgb(color);
  const linear = [red, green, blue].map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!;
}

function contrast(foreground: string, background: string): number {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

describe('theme token contrast', () => {
  it('keeps primary, muted, status, and accent token pairs at WCAG AA contrast', () => {
    for (const style of STYLES) {
      for (const scheme of SCHEMES) {
        for (const accent of Object.keys(ACCENTS) as (keyof typeof ACCENTS)[]) {
          const theme = resolveTheme({ mode: scheme, style, accent, fontScale: 'normal' }, scheme);
          const { colors } = theme;
          const surfaces = [colors.app, colors.surface, colors.surfaceRaised];
          const glassSurface = composite(colors.glassSurface, colors.app);
          const stateSurfaces = [
            composite(colors.successSubtle, colors.surfaceRaised),
            composite(colors.dangerSubtle, colors.surfaceRaised),
            composite(colors.warningSubtle, colors.surfaceRaised),
          ];

          for (const background of surfaces) {
            expect(contrast(colors.textPrimary, background)).toBeGreaterThanOrEqual(4.5);
            expect(contrast(colors.textMuted, background)).toBeGreaterThanOrEqual(4.5);
          }
          expect(contrast(colors.textOnInverse, colors.inverse)).toBeGreaterThanOrEqual(4.5);
          expect(contrast(colors.textOnDanger, colors.danger)).toBeGreaterThanOrEqual(4.5);
          expect(contrast(colors.onAccent, colors.accent)).toBeGreaterThanOrEqual(4.5);
          const accentTextContrast = contrast(
            colors.accentText,
            composite(colors.accentSubtle, colors.surfaceRaised),
          );
          if (accentTextContrast < 4.5) {
            throw new Error(
              `Accent text contrast ${style}/${scheme}/${accent}: ${accentTextContrast}`,
            );
          }
          expect(contrast(colors.success, stateSurfaces[0]!)).toBeGreaterThanOrEqual(4.5);
          expect(contrast(colors.danger, stateSurfaces[1]!)).toBeGreaterThanOrEqual(4.5);
          expect(contrast(colors.warning, stateSurfaces[2]!)).toBeGreaterThanOrEqual(4.5);

          if (style === 'glass') {
            expect(contrast(colors.textPrimary, glassSurface)).toBeGreaterThanOrEqual(4.5);
            expect(contrast(colors.textMuted, glassSurface)).toBeGreaterThanOrEqual(4.5);
          }
        }
      }
    }
  });
});
