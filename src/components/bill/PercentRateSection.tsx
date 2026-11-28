import { Text, TextInput, View } from 'react-native';
import { Chip } from '@/components/ui/Chip';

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
  return (
    <View className="gap-3 rounded-2xl border border-line bg-card p-4 dark:border-line-dark dark:bg-card-dark">
      <Text className="text-lg font-semibold text-ink dark:text-ink-dark">{label}</Text>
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
        className="min-h-[52px] rounded-xl border border-line bg-surface px-4 text-base text-ink dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
      />
    </View>
  );
}
