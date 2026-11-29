import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { STRINGS } from '@/constants/strings';
import type { HelpContent } from '@/constants/help';
import { Button } from './Button';

interface HelpSheetProps {
  visible: boolean;
  content: HelpContent;
  onClose: () => void;
}

export function HelpSheet({ visible, content, onClose }: HelpSheetProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View className="flex-1 justify-end">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={STRINGS.common.close}
          onPress={onClose}
          className="absolute inset-0 bg-black/50"
        />
        <KeyboardAvoidingView behavior="padding">
          <View
            accessibilityViewIsModal
            className="rounded-t-3xl border border-line bg-card px-5 pt-5 dark:border-line-dark dark:bg-card-dark"
            style={{ maxHeight: '90%', paddingBottom: Math.max(insets.bottom, 16) }}
          >
            <View className="mb-4 h-1.5 w-10 self-center rounded-full bg-line dark:bg-line-dark" />
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text className="text-xl font-bold text-ink dark:text-ink-dark">{content.title}</Text>
              <Text className="mt-3 text-base leading-6 text-ink-muted dark:text-ink-dark-muted">
                {content.description}
              </Text>
              <View className="mb-4 mt-4 rounded-2xl bg-surface p-4 dark:bg-surface-dark">
                <Text className="text-base leading-6 text-ink dark:text-ink-dark">
                  {content.example}
                </Text>
              </View>
            </ScrollView>
            <Button label={STRINGS.help.close} onPress={onClose} className="mt-5" />
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
