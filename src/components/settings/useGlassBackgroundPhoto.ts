import { useEffect, useState } from 'react';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';
import { STRINGS } from '@/constants/strings';
import {
  deleteBackgroundImage,
  isStorageQuotaError,
  loadBackgroundImage,
  saveBackgroundImage,
} from '@/theme/backgroundImageStorage';
import { estimateImageBrightness } from '@/theme/imageBrightness';
import { DEFAULT_GLASS_PREFERENCES, type GlassPreferences } from '@/theme/themes';

export function useGlassBackgroundPhoto(
  glass: GlassPreferences,
  setGlass: (patch: Partial<GlassPreferences>) => void,
) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [userPreview, setUserPreview] = useState<{ id: string; uri: string } | null>(null);

  useEffect(() => {
    if (!glass.userImageId) {
      return;
    }

    const imageId = glass.userImageId;
    let active = true;
    let loaded: Awaited<ReturnType<typeof loadBackgroundImage>> = null;
    void loadBackgroundImage(imageId)
      .then((image) => {
        if (!active) {
          image?.dispose();
          return;
        }
        loaded = image;
        setUserPreview(image ? { id: imageId, uri: image.uri } : null);
      })
      .catch((error: unknown) => {
        console.error('Unable to load the background image preview.', error);
        if (active) setUserPreview(null);
      });

    return () => {
      active = false;
      loaded?.dispose();
    };
  }, [glass.userImageId]);

  const choosePhoto = async () => {
    setMessage(null);
    setBusy(true);
    try {
      const permissionGranted =
        Platform.OS === 'web' || (await ImagePicker.requestMediaLibraryPermissionsAsync()).granted;
      if (!permissionGranted) {
        setMessage(STRINGS.settings.theme.glass.photoPermissionDenied);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 1,
      });
      if (result.canceled) return;

      const asset = result.assets[0];
      if (!asset || asset.width <= 0 || asset.height <= 0) {
        setMessage(STRINGS.settings.theme.glass.photoSaveError);
        return;
      }

      const scale = Math.min(1, 1280 / Math.max(asset.width, asset.height));
      const width = Math.max(1, Math.round(asset.width * scale));
      const height = Math.max(1, Math.round(asset.height * scale));
      const context = ImageManipulator.ImageManipulator.manipulate(asset.uri);
      context.resize({ width, height });
      const rendered = await context.renderAsync();
      const processed = await rendered.saveAsync({
        format: ImageManipulator.SaveFormat.JPEG,
        compress: 0.82,
      });

      const imageId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      await saveBackgroundImage(imageId, processed.uri);
      const imageBrightness =
        Platform.OS === 'web' ? await estimateImageBrightness(processed.uri) : 1;
      const previousImageId = glass.userImageId;
      setGlass({ background: 'user', userImageId: imageId, imageBrightness });
      if (previousImageId) {
        try {
          await deleteBackgroundImage(previousImageId);
        } catch (error) {
          console.error('Unable to remove the previous background image.', error);
        }
      }
      setMessage(STRINGS.settings.theme.glass.photoSelected);
    } catch (error) {
      console.error('Unable to save the selected background image.', error);
      setMessage(
        isStorageQuotaError(error)
          ? STRINGS.settings.theme.glass.photoQuotaError
          : STRINGS.settings.theme.glass.photoSaveError,
      );
    } finally {
      setBusy(false);
    }
  };

  const removePhoto = async () => {
    if (!glass.userImageId) return;
    setMessage(null);
    setBusy(true);
    try {
      await deleteBackgroundImage(glass.userImageId);
      setGlass({
        background: 'aurora',
        userImageId: null,
        imageBrightness: DEFAULT_GLASS_PREFERENCES.imageBrightness,
      });
      setMessage(STRINGS.settings.theme.glass.photoRemoved);
    } catch (error) {
      console.error('Unable to delete the selected background image.', error);
      setMessage(STRINGS.settings.theme.glass.photoDeleteError);
    } finally {
      setBusy(false);
    }
  };

  return {
    busy,
    message,
    userPreview,
    choosePhoto,
    removePhoto,
    clearMessage: () => setMessage(null),
  };
}
