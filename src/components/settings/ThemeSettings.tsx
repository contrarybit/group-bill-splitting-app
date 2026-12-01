import { Text, View } from 'react-native';
import type { HelpScreen } from '@/constants/help';
import { STRINGS } from '@/constants/strings';
import { DEFAULT_THEME_PREFERENCES } from '@/theme/themes';
import type { FontScale, ThemeMode, ThemeStyle } from '@/theme/themes';
import type { ThemeAccent } from '@/theme/accents';
import { useTheme } from '@/theme/useTheme';
import { useHaptics } from '@/hooks/useHaptics';
import { useSettingsStore } from '@/store/settings';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { InfoButton } from '@/components/ui/InfoButton';
import { GlassBackgroundSettings } from './GlassBackgroundSettings';

type ThemeOption<T extends string> = { value: T; label: string };

const MODES: readonly ThemeOption<ThemeMode>[] = [
  { value: 'system', label: STRINGS.settings.theme.mode.system },
  { value: 'light', label: STRINGS.settings.theme.mode.light },
  { value: 'dark', label: STRINGS.settings.theme.mode.dark },
];
const STYLES: readonly ThemeOption<ThemeStyle>[] = [
  { value: 'standard', label: STRINGS.settings.theme.style.standard },
  { value: 'glass', label: STRINGS.settings.theme.style.glass },
  { value: 'amoled', label: STRINGS.settings.theme.style.amoled },
  { value: 'pub', label: STRINGS.settings.theme.style.pub },
  { value: 'paper', label: STRINGS.settings.theme.style.paper },
];
const ACCENT_OPTIONS: readonly ThemeOption<ThemeAccent>[] = [
  { value: 'green', label: STRINGS.settings.theme.accent.green },
  { value: 'blue', label: STRINGS.settings.theme.accent.blue },
  { value: 'orange', label: STRINGS.settings.theme.accent.orange },
  { value: 'pink', label: STRINGS.settings.theme.accent.pink },
  { value: 'violet', label: STRINGS.settings.theme.accent.violet },
];
const FONT_SCALES: readonly ThemeOption<FontScale>[] = [
  { value: 'normal', label: STRINGS.settings.theme.fontScale.normal },
  { value: 'large', label: STRINGS.settings.theme.fontScale.large },
  { value: 'xlarge', label: STRINGS.settings.theme.fontScale.xlarge },
];

function OptionGroup<T extends string>({
  title,
  screen,
  options,
  selected,
  onSelect,
}: {
  title: string;
  screen: HelpScreen;
  options: readonly ThemeOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
}) {
  return (
    <View className="mb-4">
      <View className="mb-2 flex-row items-center justify-between">
        <Text className="text-sm font-medium text-muted">{title}</Text>
        <InfoButton screen={screen} />
      </View>
      <View className="flex-row flex-wrap gap-2">
        {options.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={selected === option.value}
            onPress={() => onSelect(option.value)}
          />
        ))}
      </View>
    </View>
  );
}

export function ThemeSettings() {
  const preferences = useSettingsStore((state) => state.theme);
  const setTheme = useSettingsStore((state) => state.setTheme);
  const theme = useTheme();
  const haptics = useHaptics();

  const select = (value: Partial<typeof preferences>) => {
    haptics.light();
    setTheme(value);
  };

  return (
    <View className="mb-6 rounded-2xl border border-line bg-surface-raised p-4">
      <Text className="mb-3 text-lg font-semibold text-primary">
        {STRINGS.settings.theme.title}
      </Text>
      <OptionGroup
        title={STRINGS.settings.theme.modeTitle}
        screen="themeMode"
        options={MODES}
        selected={preferences.mode}
        onSelect={(mode) => select({ mode })}
      />
      <OptionGroup
        title={STRINGS.settings.theme.styleTitle}
        screen="themeStyle"
        options={STYLES}
        selected={preferences.style}
        onSelect={(style) => select({ style })}
      />
      <OptionGroup
        title={STRINGS.settings.theme.accentTitle}
        screen="themeAccent"
        options={ACCENT_OPTIONS}
        selected={preferences.accent}
        onSelect={(accent) => select({ accent })}
      />
      <OptionGroup
        title={STRINGS.settings.theme.fontScaleTitle}
        screen="fontScale"
        options={FONT_SCALES}
        selected={preferences.fontScale}
        onSelect={(fontScale) => select({ fontScale })}
      />
      {theme.effectiveStyle === 'glass' ? <GlassBackgroundSettings /> : null}
      {theme.hasStyleConflict ? (
        <Text className="mb-3 text-sm text-warning">
          {STRINGS.settings.theme.conflictNote(
            STRINGS.settings.theme.style[preferences.style],
            STRINGS.settings.theme.mode[theme.colorScheme],
          )}
        </Text>
      ) : null}
      {theme.effectiveStyle === 'glass' ? null : (
        <>
          <View className="mb-3 rounded-2xl border border-line bg-surface-raised p-4">
            <Text className="text-base font-semibold text-primary">
              {STRINGS.settings.theme.previewTitle}
            </Text>
            <Text className="mt-1 text-sm text-muted">{STRINGS.settings.theme.previewDetail}</Text>
            <Text className="mt-3 text-2xl font-bold tabular-nums text-accent">
              {STRINGS.settings.theme.previewAmount}
            </Text>
          </View>
          <Text className="mb-3 text-sm text-muted">{STRINGS.settings.theme.previewCaption}</Text>
        </>
      )}
      <Button
        label={STRINGS.settings.theme.reset}
        variant="secondary"
        onPress={() => {
          haptics.light();
          setTheme({
            ...DEFAULT_THEME_PREFERENCES,
            glass: {
              ...DEFAULT_THEME_PREFERENCES.glass,
              userImageId: preferences.glass.userImageId,
            },
          });
        }}
      />
    </View>
  );
}
