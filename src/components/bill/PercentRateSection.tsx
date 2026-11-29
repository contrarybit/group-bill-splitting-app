import { Text, TextInput, View } from 'react-native';
import { Chip } from '@/components/ui/Chip';
import { useTheme } from '@/theme/useTheme';

interface PercentRateSectionProps {
  label: string;
  quickRates: readonly { bp: number; label: string }[];
  selectedRate: number;
  value: string;
  placeholder: string;
  onChangeText: (text: string) => void;
  onSelectRate: (bp: number) => void;
}

export function PercentRateSection({
  label,
  quickRates,
  selectedRate,
  value,
  placeholder,
  onChangeText,
  onSelectRate,
}: PercentRateSectionProps) {
  const theme = useTheme();

  return (
    <View className="gap-3 rounded-2xl border border-line bg-surface-raised p-4  ">
      <Text className="text-lg font-semibold text-primary ">{label}</Text>
      <View className="flex-row gap-2">
        {quickRates.map(({ bp, label: rateLabel }) => (
          <Chip
            key={bp}
            label={rateLabel}
            selected={selectedRate === bp}
            onPress={() => onSelectRate(bp)}
          />
        ))}
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onBlur={() => onChangeText(value)}
        inputMode="decimal"
        selectTextOnFocus
        accessibilityLabel={label}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted}
        className="min-h-[52px] rounded-xl border border-line bg-surface px-4 text-base text-primary   "
      />
    </View>
  );
}
