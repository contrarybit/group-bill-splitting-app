import { CheckCircle2, TrendingDown, TrendingUp } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { STRINGS } from '@/constants/strings';
import { formatVnd } from '@/lib/money/format';
import type { SplitResult } from '@/types';

interface SummaryVarianceCardProps {
  result: SplitResult;
  recipientName: string;
}

export function SummaryVarianceCard({ result, recipientName }: SummaryVarianceCardProps) {
  if (result.variance > 0) {
    return (
      <View
        accessibilityLabel={STRINGS.summary.varianceSurplus(
          formatVnd(result.variance),
          recipientName,
        )}
        className="gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950"
      >
        <View className="flex-row items-center gap-2">
          <TrendingUp color="#059669" size={22} />
          <Text className="text-xl font-bold text-emerald-800 dark:text-emerald-300">
            {STRINGS.summary.varianceSurplus(formatVnd(result.variance), recipientName)}
          </Text>
        </View>
        <Text className="text-base text-emerald-800 dark:text-emerald-300">
          {STRINGS.summary.varianceRecipient(recipientName)}
        </Text>
      </View>
    );
  }

  if (result.variance < 0) {
    return (
      <View
        accessibilityLabel={STRINGS.summary.varianceDeficit(
          formatVnd(result.varianceMagnitude),
          recipientName,
        )}
        className="gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950"
      >
        <View className="flex-row items-center gap-2">
          <TrendingDown color="#D97706" size={22} />
          <Text className="text-xl font-bold text-amber-800 dark:text-amber-300">
            {STRINGS.summary.varianceDeficit(formatVnd(result.varianceMagnitude), recipientName)}
          </Text>
        </View>
        <Text className="text-base text-amber-800 dark:text-amber-300">
          {STRINGS.summary.varianceRecipient(recipientName)}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-row items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950">
      <CheckCircle2 color="#059669" size={22} />
      <Text className="text-xl font-bold text-emerald-800 dark:text-emerald-300">
        {STRINGS.summary.matched}
      </Text>
    </View>
  );
}
