import { CheckCircle2, TrendingDown, TrendingUp } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { STRINGS } from '@/constants/strings';
import { formatVnd } from '@/lib/money/format';
import { useTheme } from '@/theme/useTheme';
import type { SplitResult } from '@/types';

interface SummaryVarianceCardProps {
  result: SplitResult;
  recipientName: string;
}

export function SummaryVarianceCard({ result, recipientName }: SummaryVarianceCardProps) {
  const theme = useTheme();
  if (result.variance > 0) {
    return (
      <View
        accessibilityLabel={STRINGS.summary.varianceSurplus(
          formatVnd(result.variance),
          recipientName,
        )}
        className="gap-2 rounded-2xl border border-success bg-success-subtle p-4"
      >
        <View className="flex-row items-center gap-2">
          <TrendingUp color={theme.colors.success} size={22} />
          <Text className="text-xl font-bold text-success ">
            {STRINGS.summary.varianceSurplus(formatVnd(result.variance), recipientName)}
          </Text>
        </View>
        <Text className="text-base text-success ">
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
        className="gap-2 rounded-2xl border border-warning bg-warning-subtle p-4"
      >
        <View className="flex-row items-center gap-2">
          <TrendingDown color={theme.colors.warning} size={22} />
          <Text className="text-xl font-bold text-warning">
            {STRINGS.summary.varianceDeficit(formatVnd(result.varianceMagnitude), recipientName)}
          </Text>
        </View>
        <Text className="text-base text-warning">
          {STRINGS.summary.varianceRecipient(recipientName)}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-row items-center gap-2 rounded-2xl border border-success bg-success-subtle p-4">
      <CheckCircle2 color={theme.colors.success} size={22} />
      <Text className="text-xl font-bold text-success ">{STRINGS.summary.matched}</Text>
    </View>
  );
}
