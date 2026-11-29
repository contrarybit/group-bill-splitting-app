import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
  accessibilityLabel?: string;
}

export function Chip({
  label,
  selected = false,
  onPress,
  leftIcon,
  rightIcon,
  className,
  accessibilityLabel,
}: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`min-h-[48px] flex-row items-center rounded-full border px-4 ${
        selected ? 'border-accent bg-accent-subtle  ' : 'border-line bg-surface-raised  '
      } active:opacity-80 ${className ?? ''}`}
    >
      {leftIcon ? <View className="mr-1.5">{leftIcon}</View> : null}
      <Text className={`text-base font-medium ${selected ? 'text-accent-text ' : 'text-primary '}`}>
        {label}
      </Text>
      {rightIcon ? <View className="ml-1.5">{rightIcon}</View> : null}
    </Pressable>
  );
}
