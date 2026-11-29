import type { TextInputProps } from 'react-native';
import { Text, TextInput, View } from 'react-native';
import { STRINGS } from '@/constants/strings';
import { useTheme } from '@/theme/useTheme';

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
  const theme = useTheme();

  return (
    <View className="gap-1">
      <Text className="text-sm font-medium text-muted ">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        inputMode="numeric"
        selectTextOnFocus
        placeholder={STRINGS.common.moneyPlaceholder}
        placeholderTextColor={theme.colors.textMuted}
        accessibilityLabel={label}
        className={`min-h-[52px] rounded-xl border bg-surface-raised px-4 text-primary   ${
          error ? 'border-danger ' : 'border-line '
        } ${large ? 'text-3xl font-bold' : 'text-lg'}`}
        {...props}
      />
      {error ? <Text className="text-sm text-danger ">{error}</Text> : null}
    </View>
  );
}
