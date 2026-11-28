import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets, type Edge } from 'react-native-safe-area-context';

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
    <SafeAreaView
      edges={edges}
      className={`flex-1 bg-surface dark:bg-surface-dark ${className ?? ''}`}
    >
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
          <View
            testID="screen-footer"
            nativeID="screen-footer"
            style={{ paddingBottom: footerBottomPadding }}
            className="border-t border-line bg-card px-4 pt-3 dark:border-line-dark dark:bg-card-dark"
          >
            {footer}
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
