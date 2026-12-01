import type { ReactNode } from 'react';
import { useContext } from 'react';
import { BlurView } from 'expo-blur';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { BackgroundTargetContext } from '@/theme/BackgroundTargetContext';
import { useReducedTransparency } from '@/theme/useReducedTransparency';
import { GLASS_BLUR_LEVELS } from '@/theme/backgrounds';

interface GlassSurfaceProps {
  children?: ReactNode;
  className?: string;
  accessibilityLabel?: string;
  nativeID?: string;
  testID?: string;
  accessibilityViewIsModal?: boolean;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  variant?: 'regular' | 'heavy';
}

export function GlassSurface({
  children,
  className,
  accessibilityLabel,
  nativeID,
  testID,
  accessibilityViewIsModal,
  style,
  radius,
  variant = 'regular',
}: GlassSurfaceProps) {
  const theme = useTheme();
  const backgroundTarget = useContext(BackgroundTargetContext);
  const reducedTransparency = useReducedTransparency();
  const isGlass = theme.effectiveStyle === 'glass';
  const reduceEffects = reducedTransparency || theme.glass.reduceEffects;
  const useNativeBlur = isGlass && Platform.OS !== 'web' && !reduceEffects;
  const wrapperStyle: StyleProp<ViewStyle> = [
    isGlass && Platform.OS !== 'web' && !reduceEffects
      ? { backgroundColor: 'transparent' }
      : undefined,
    radius === undefined ? undefined : { borderRadius: radius, overflow: 'hidden' },
    style,
  ];

  return (
    <View
      nativeID={nativeID}
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      accessibilityViewIsModal={accessibilityViewIsModal}
      className={`bg-surface-raised ${isGlass ? `glass-surface ${variant === 'heavy' ? 'glass-surface-heavy' : ''}` : ''} ${className ?? ''}`}
      style={wrapperStyle}
    >
      {useNativeBlur ? (
        <BlurView
          pointerEvents="none"
          intensity={Math.min(
            100,
            GLASS_BLUR_LEVELS[theme.glass.blurLevel].nativeIntensity +
              (variant === 'heavy' ? 10 : 0),
          )}
          tint="default"
          blurTarget={Platform.OS === 'android' ? (backgroundTarget ?? undefined) : undefined}
          blurMethod={Platform.OS === 'android' ? 'dimezisBlurViewSdk31Plus' : undefined}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {isGlass && Platform.OS !== 'web' ? (
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: reduceEffects
                ? theme.colors.surfaceRaised
                : variant === 'heavy'
                  ? theme.colors.glassSurfaceHeavy
                  : theme.colors.glassSurface,
            },
          ]}
        />
      ) : null}
      {children}
    </View>
  );
}
