import { AlertTriangle } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { STRINGS } from '@/constants/strings';
import { formatVnd } from '@/lib/money/format';
import type { SplitResult, SplitWarning } from '@/types';

function warningMessage(warning: SplitWarning): string {
  switch (warning.code) {
    case 'PAYMENTS_MISMATCH':
      return STRINGS.summary.warningPaymentMismatch(
        formatVnd(warning.total),
        formatVnd(warning.paidTotal),
      );
    case 'DISCOUNT_EXCEEDS_SUBTOTAL':
      return STRINGS.summary.warningDiscount;
    case 'ZERO_SUBTOTAL':
      return STRINGS.summary.warningZero;
    case 'ITEM_NO_ASSIGNEE':
      return STRINGS.summary.warningMissingAssignee;
    case 'TOTAL_OVERRIDE_MISMATCH':
      return STRINGS.summary.warningOverride(
        formatVnd(warning.computed),
        formatVnd(warning.override),
      );
  }
}

export function SummaryWarnings({ result }: { result: SplitResult }) {
  if (result.warnings.length === 0) return null;

  return (
    <View className="gap-2">
      {result.warnings.map((warning, index) => (
        <View
          key={`${warning.code}-${index}`}
          className="flex-row items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950"
        >
          <AlertTriangle color="#D97706" size={20} />
          <Text className="flex-1 text-base text-amber-900 dark:text-amber-200">
            {warningMessage(warning)}
          </Text>
        </View>
      ))}
    </View>
  );
}
