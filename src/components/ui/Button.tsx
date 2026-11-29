import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  icon?: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, { container: string; text: string }> = {
  primary: {
    container: 'bg-accent',
    text: 'text-on-accent',
  },
  secondary: {
    container: 'border border-line bg-surface-raised',
    text: 'text-primary',
  },
  ghost: {
    container: 'bg-transparent',
    text: 'text-accent-text',
  },
  danger: {
    container: 'bg-danger',
    text: 'text-on-danger',
  },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  icon,
  className,
}: ButtonProps) {
  const styles = VARIANT_CLASSES[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-[48px] flex-row items-center justify-center rounded-xl px-4 ${styles.container} ${
        disabled ? 'opacity-40' : 'active:opacity-80'
      } ${className ?? ''}`}
    >
      {icon ? <View className="mr-2">{icon}</View> : null}
      <Text className={`text-base font-semibold ${styles.text}`}>{label}</Text>
    </Pressable>
  );
}
