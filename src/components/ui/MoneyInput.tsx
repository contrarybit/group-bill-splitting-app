import type { TextInputProps } from 'react-native';
import { Text, TextInput, View } from 'react-native';
import { STRINGS } from '@/constants/strings';

interface MoneyInputProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
  large?: boolean;
}

export function MoneyInput({
  label,
  value,
  onChangeText,
  error,
  large = false,
  ...props
}: MoneyInputProps) {
  return (
    <View className="gap-1">
      <Text className="text-sm font-medium text-ink-muted dark:text-ink-dark-muted">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        inputMode="numeric"
        selectTextOnFocus
        placeholder={STRINGS.common.moneyPlaceholder}
        accessibilityLabel={label}
        className={`min-h-[52px] rounded-xl border bg-card px-4 text-ink dark:bg-card-dark dark:text-ink-dark ${
          error
            ? 'border-red-500 dark:border-red-400'
            : 'border-line dark:border-line-dark'
        } ${large ? 'text-3xl font-bold' : 'text-lg'}`}
        {...props}
      />
      {error ? <Text className="text-sm text-red-600 dark:text-red-400">{error}</Text> : null}
    </View>
  );
}
