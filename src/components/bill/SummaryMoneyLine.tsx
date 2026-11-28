import { Text, View } from 'react-native';

interface SummaryMoneyLineProps {
  label: string;
  value: string;
  prominent?: boolean;
}

export function SummaryMoneyLine({ label, value, prominent = false }: SummaryMoneyLineProps) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text className="flex-1 text-base text-ink-muted dark:text-ink-dark-muted">{label}</Text>
      <Text
        className={`tabular-nums text-right font-bold text-ink dark:text-ink-dark ${
          prominent ? 'text-2xl' : 'text-base'
        }`}
      >
        {value}
      </Text>
    </View>
  );
}
