import { useEffect, useMemo, useState, type ComponentRef, type RefObject } from 'react';
import { BlurTargetView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, View } from 'react-native';
import { STRINGS } from '@/constants/strings';
import { useSettingsStore } from '@/store/settings';
import { reportStorageError } from '@/store/storage';
import {
  GLASS_BACKGROUND_LICENSES,
  GLASS_GRADIENTS,
  getBackgroundBrightness,
  getEffectiveScrimOpacity,
  getImageScrimColor,
} from './backgrounds';
import { GLASS_BACKGROUND_IMAGES } from './backgroundImages';
import { loadBackgroundImage, type LoadedBackgroundImage } from './backgroundImageStorage';
import { useTheme } from './useTheme';

interface BackgroundLayerProps {
  targetRef: RefObject<ComponentRef<typeof View> | null>;
}

export function BackgroundLayer({ targetRef }: BackgroundLayerProps) {
  const { colorScheme } = useTheme();
  const glass = useSettingsStore((state) => state.theme.glass);
  const [loadedUserImage, setLoadedUserImage] = useState<{
    id: string;
    image: LoadedBackgroundImage;
  } | null>(null);
  const selectedImageId = glass.background === 'user' ? glass.userImageId : null;
  const userImage =
    selectedImageId && loadedUserImage?.id === selectedImageId ? loadedUserImage.image : null;

  useEffect(() => {
    if (!selectedImageId) {
      return;
    }

    let active = true;
    let loaded: LoadedBackgroundImage | null = null;
    void loadBackgroundImage(selectedImageId)
      .then((image) => {
        if (!active) {
          image?.dispose();
          return;
        }
        if (!image) {
          throw new Error('The selected background image is missing.');
        }
        loaded = image;
        setLoadedUserImage({ id: selectedImageId, image });
      })
      .catch((error: unknown) => {
        if (active) {
          reportStorageError(error);
        }
      });

    return () => {
      active = false;
      loaded?.dispose();
    };
  }, [selectedImageId]);

  const gradient = useMemo(
    () => GLASS_GRADIENTS.find((item) => item.id === glass.background) ?? GLASS_GRADIENTS[0]!,
    [glass.background],
  );
  const photo = GLASS_BACKGROUND_LICENSES.find((item) => item.id === glass.background);
  const brightness =
    glass.background === 'user'
      ? userImage
        ? glass.imageBrightness
        : 1
      : getBackgroundBrightness(glass.background);
  const imageScrim =
    photo && glass.useBackgroundScrimDefaults
      ? photo.defaultScrim[colorScheme]
      : glass.imageScrim;
  const scrimOpacity = getEffectiveScrimOpacity(
    imageScrim,
    brightness,
    photo ? photo.defaultScrim[colorScheme] / 100 : undefined,
  );

  return (
    <BlurTargetView
      ref={targetRef}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      {glass.background === 'user' && userImage ? (
        <Image
          accessibilityLabel={STRINGS.settings.theme.glass.backgroundImageAccessibility}
          source={{ uri: userImage.uri }}
          resizeMode="cover"
          fadeDuration={0}
          style={StyleSheet.absoluteFill}
        />
      ) : photo ? (
        <Image
          accessibilityLabel={STRINGS.settings.theme.glass.backgroundImageAccessibility}
          source={GLASS_BACKGROUND_IMAGES[photo.id]}
          resizeMode="cover"
          fadeDuration={0}
          style={StyleSheet.absoluteFill}
        />
      ) : (
        <LinearGradient
          colors={gradient.colors}
          locations={gradient.locations}
          style={StyleSheet.absoluteFill}
        />
      )}
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: getImageScrimColor(scrimOpacity, colorScheme) },
        ]}
      />
    </BlurTargetView>
  );
}
