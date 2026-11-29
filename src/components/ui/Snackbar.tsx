import { Pressable, Text, View } from 'react-native';
import { STRINGS } from '@/constants/strings';

interface SnackbarProps {
  visible: boolean;
  message: string;
  hasUndo?: boolean;
  onUndo?: () => void;
  onDismiss?: () => void;
}

export function Snackbar({ visible, message, hasUndo = false, onUndo, onDismiss }: SnackbarProps) {
  if (!visible) {
    return null;
  }

  return (
    <View className="mx-4 mb-2 flex-row items-center justify-between rounded-xl bg-inverse px-4 py-2 shadow-md">
      <Text className="mr-3 flex-1 text-base text-on-inverse" numberOfLines={2}>
        {message}
      </Text>
      {hasUndo && onUndo ? (
        <Pressable
          accessibilityRole="button"
          onPress={onUndo}
          className="min-h-[48px] items-center justify-center px-2 active:opacity-70"
        >
          <Text className="text-base font-bold text-on-inverse">{STRINGS.common.undo}</Text>
        </Pressable>
      ) : onDismiss ? (
        <Pressable
          accessibilityRole="button"
          onPress={onDismiss}
          className="min-h-[48px] items-center justify-center px-2 active:opacity-70"
        >
          <Text className="text-base font-semibold text-on-inverse">{STRINGS.common.close}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
