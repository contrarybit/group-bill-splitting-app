import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, Linking, Pressable, Switch, Text, View } from 'react-native';
import { STRINGS } from '@/constants/strings';
import { useSettingsStore } from '@/store/settings';
import { DEFAULT_GLASS_PREFERENCES } from '@/theme/themes';
import {
  GLASS_BACKGROUND_LICENSES,
  GLASS_GRADIENTS,
  type GlassBlurLevel,
} from '@/theme/backgrounds';
import { GLASS_BACKGROUND_IMAGES } from '@/theme/backgroundImages';
import { useTheme } from '@/theme/useTheme';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { InfoButton } from '@/components/ui/InfoButton';
import { Button } from '@/components/ui/Button';
import { useGlassBackgroundPhoto } from './useGlassBackgroundPhoto';

const BLUR_LEVELS: readonly GlassBlurLevel[] = ['clear', 'balanced', 'dense'];

export function GlassBackgroundSettings() {
  const glass = useSettingsStore((state) => state.theme.glass);
  const setTheme = useSettingsStore((state) => state.setTheme);
  const theme = useTheme();
  const labels = STRINGS.settings.theme.glass;
  const thumbnailOverlay =
    theme.colorScheme === 'dark' ? 'rgba(255, 255, 255, 0.82)' : 'rgba(0, 0, 0, 0.42)';
  const selectedPhoto = GLASS_BACKGROUND_LICENSES.find((item) => item.id === glass.background);
  const imageScrimMinimum = selectedPhoto
    ? selectedPhoto.defaultScrim[theme.colorScheme]
    : 20;
  const imageScrimValue =
    selectedPhoto && glass.useBackgroundScrimDefaults
      ? imageScrimMinimum
      : glass.imageScrim;
  const setGlass = (patch: Partial<typeof glass>) => {
    setTheme({ glass: patch });
  };
  const { busy, message, userPreview, choosePhoto, removePhoto, clearMessage } =
    useGlassBackgroundPhoto(glass, setGlass);
  const userPreviewUri = userPreview?.id === glass.userImageId ? userPreview.uri : null;
  const [sourceLinkError, setSourceLinkError] = useState(false);

  const openSource = async (source: string) => {
    try {
      await Linking.openURL(source);
      setSourceLinkError(false);
    } catch (error) {
      console.error('Unable to open Pixabay background source.', error);
      setSourceLinkError(true);
    }
  };

  const reset = () => {
    clearMessage();
    setGlass({
      ...DEFAULT_GLASS_PREFERENCES,
      userImageId: glass.userImageId,
    });
  };

  return (
    <View className="mb-4 rounded-2xl border border-line bg-surface-raised p-4">
      <View className="mb-2 flex-row items-center justify-between">
        <Text className="text-base font-semibold text-primary">{labels.title}</Text>
        <InfoButton screen="themeGlass" />
      </View>

      <Text className="mb-2 text-sm font-medium text-muted">{labels.backgroundTitle}</Text>
      <View className="mb-2 flex-row flex-wrap justify-between">
        {GLASS_GRADIENTS.map((background) => {
          const selected = glass.background === background.id;
          return (
            <Pressable
              key={background.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={labels.backgrounds[background.id]}
              onPress={() => setGlass({ background: background.id })}
              className={`mb-2 w-[48%] overflow-hidden rounded-xl border ${selected ? 'border-accent' : 'border-line'}`}
            >
              <LinearGradient
                colors={background.colors}
                locations={background.locations}
                style={{ height: 72, justifyContent: 'flex-end', padding: 8 }}
              >
                <View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: thumbnailOverlay,
                  }}
                />
                <Text className="text-sm font-semibold text-on-inverse">
                  {labels.backgrounds[background.id]}
                </Text>
              </LinearGradient>
            </Pressable>
          );
        })}
        {GLASS_BACKGROUND_LICENSES.map((background) => {
          const selected = glass.background === background.id;
          return (
            <Pressable
              key={background.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={labels.backgrounds[background.id]}
              onPress={() => setGlass({ background: background.id })}
              className={`mb-2 w-[48%] overflow-hidden rounded-xl border ${selected ? 'border-accent' : 'border-line'}`}
            >
              <Image
                source={GLASS_BACKGROUND_IMAGES[background.id]}
                resizeMode="cover"
                fadeDuration={0}
                style={{ height: 72, width: '100%' }}
              />
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: thumbnailOverlay,
                }}
              />
              <Text
                pointerEvents="none"
                className="absolute bottom-2 left-2 right-2 text-sm font-semibold text-on-inverse"
              >
                {labels.backgrounds[background.id]}
              </Text>
            </Pressable>
          );
        })}
        {glass.userImageId ? (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: glass.background === 'user' }}
            accessibilityLabel={labels.savedPhoto}
            onPress={() => setGlass({ background: 'user' })}
            className={`mb-2 h-[72px] w-[48%] justify-end overflow-hidden rounded-xl border p-2 ${glass.background === 'user' ? 'border-accent' : 'border-line'}`}
          >
            {userPreviewUri ? (
              <Image
                source={{ uri: userPreviewUri }}
                resizeMode="cover"
                fadeDuration={0}
                style={{ position: 'absolute', inset: 0 }}
              />
            ) : null}
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: thumbnailOverlay,
              }}
            />
            <Text className="text-sm font-semibold text-on-inverse">{labels.savedPhoto}</Text>
          </Pressable>
        ) : null}
      </View>
      <View className="mb-3 flex-row gap-2">
        <Button
          label={labels.choosePhoto}
          variant="secondary"
          disabled={busy}
          onPress={() => void choosePhoto()}
          className="flex-1"
        />
        {glass.userImageId ? (
          <Button
            label={labels.removePhoto}
            variant="danger"
            disabled={busy}
            onPress={() => void removePhoto()}
            className="flex-1"
          />
        ) : null}
      </View>

      <View className="mb-3">
        <Text className="text-sm font-medium text-primary">
          {labels.imageScrim}: {imageScrimValue}%
        </Text>
        <Slider
          accessibilityLabel={labels.imageScrim}
          minimumValue={imageScrimMinimum}
          maximumValue={95}
          step={1}
          value={imageScrimValue}
          minimumTrackTintColor={theme.colors.accent}
          maximumTrackTintColor={theme.colors.borderLine}
          thumbTintColor={theme.colors.accent}
          onValueChange={(imageScrim) =>
            setGlass({
              imageScrim: Math.round(imageScrim),
              useBackgroundScrimDefaults: false,
            })
          }
        />
      </View>

      <Text className="mb-2 text-sm font-medium text-muted">{labels.blurLevel}</Text>
      <View className="mb-4 flex-row gap-2">
        {BLUR_LEVELS.map((blurLevel) => {
          const selected = glass.blurLevel === blurLevel;
          return (
            <Pressable
              key={blurLevel}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setGlass({ blurLevel })}
              className={`min-h-12 flex-1 items-center justify-center rounded-xl border px-2 ${selected ? 'border-accent bg-accent-subtle' : 'border-line bg-surface-raised'}`}
            >
              <Text
                className={`text-center text-sm font-medium ${selected ? 'text-accent' : 'text-primary'}`}
              >
                {labels.blurLevels[blurLevel]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View className="mb-4 flex-row items-center justify-between">
        <View className="mr-3 flex-1">
          <Text className="text-sm font-medium text-primary">{labels.reduceEffects}</Text>
          <Text className="mt-1 text-xs text-muted">{labels.reduceEffectsHint}</Text>
        </View>
        <Switch
          accessibilityRole="switch"
          accessibilityLabel={labels.reduceEffects}
          value={glass.reduceEffects}
          onValueChange={(reduceEffects) => setGlass({ reduceEffects })}
          trackColor={{ false: theme.colors.borderLine, true: theme.colors.accent }}
          thumbColor={theme.colors.surfaceRaised}
        />
      </View>

      <GlassSurface
        accessibilityLabel={labels.previewAccessibility}
        className="rounded-2xl border border-line p-4"
      >
        <Text className="text-base font-semibold text-primary">{labels.previewTitle}</Text>
        <Text className="mt-1 text-sm text-muted">{labels.previewDetail}</Text>
        <Text className="mt-3 text-2xl font-bold tabular-nums text-accent">
          {labels.previewAmount}
        </Text>
      </GlassSurface>

      <View className="mt-4 border-t border-line pt-3">
        <Text className="mb-2 text-sm font-semibold text-primary">{labels.attributionTitle}</Text>
        {GLASS_BACKGROUND_LICENSES.length === 0 ? (
          <Text className="text-sm text-muted">{labels.attributionEmpty}</Text>
        ) : (
          GLASS_BACKGROUND_LICENSES.map((license) => (
            <View key={license.filename} className="mb-2">
              <Text className="font-medium text-primary">{license.title}</Text>
              <Text className="mt-1 text-xs text-muted">
                {labels.attributionCredit}: {license.author}
              </Text>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`${labels.attributionSource}: ${license.source}`}
                onPress={() => void openSource(license.source)}
              >
                <Text className="text-xs text-accent underline">{license.source}</Text>
              </Pressable>
              <Text className="text-xs text-muted">
                {labels.attributionLicense}: {license.license}
              </Text>
              <Text className="text-xs text-muted">
                {labels.attributionNotes}: {license.modifications}
              </Text>
            </View>
          ))
        )}
      </View>
      {sourceLinkError ? (
        <Text className="mt-2 text-sm text-danger">{labels.attributionOpenError}</Text>
      ) : null}
      {message ? <Text className="mt-3 text-sm text-muted">{message}</Text> : null}
      <Button label={labels.reset} variant="secondary" onPress={reset} className="mt-3" />
    </View>
  );
}
