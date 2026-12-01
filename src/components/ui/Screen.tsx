import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets, type Edge } from 'react-native-safe-area-context';
import { GlassSurface } from './GlassSurface';

interface ScreenProps {
  children: ReactNode;
  edges?: Edge[];
  scroll?: boolean;
  footer?: ReactNode;
  keyboardVerticalOffset?: number;
  className?: string;
  contentClassName?: string;
}

/**
 * Base screen wrapper handling SafeArea (iOS & Android edge-to-edge),
 * KeyboardAvoidingView, and sticky bottom footer with safe bottom inset.
 */
export function Screen({
  children,
  edges = ['top'],
  scroll = true,
  footer,
  keyboardVerticalOffset = 0,
  className,
  contentClassName,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const footerBottomPadding = Math.max(insets.bottom, 12);

  return (
    <SafeAreaView edges={edges} className={`flex-1 bg-app ${className ?? ''}`}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        {scroll ? (
          <ScrollView
            className="flex-1"
            contentContainerClassName={contentClassName}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
          >
            {children}
          </ScrollView>
        ) : (
          <View className={`flex-1 ${contentClassName ?? ''}`}>{children}</View>
        )}

        {footer ? (
          <GlassSurface
            variant="heavy"
            testID="screen-footer"
            nativeID="screen-footer"
            style={{ paddingBottom: footerBottomPadding }}
            radius={0}
            className="border-t border-line px-4 pt-3"
          >
            {footer}
          </GlassSurface>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
