import { AlertTriangle } from 'lucide-react-native';
import { Text, View, useColorScheme } from 'react-native';
import { STRINGS } from '@/constants/strings';
import { formatVnd } from '@/lib/money/format';
import { useDraftBillStore } from '@/store/draftBill';
import { useSplitResult } from '@/hooks/useSplitResult';

export function SplitPreview() {
  const isDark = useColorScheme() === 'dark';
  const bill = useDraftBillStore((state) => state.bill);
  const { result } = useSplitResult();

  if (!bill || !result) return null;

  const rows = [
    [STRINGS.bill.subtotal, result.subtotal],
    [STRINGS.bill.discount, -result.discountAmount],
    [STRINGS.bill.service, result.serviceAmount],
    [STRINGS.bill.vat, result.vatAmount],
  ] as const;

  return (
    <View className="gap-2 rounded-2xl border border-line bg-card p-4 dark:border-line-dark dark:bg-card-dark">
      <Text className="text-base font-semibold text-ink dark:text-ink-dark">
        {STRINGS.bill.previewTitle}
      </Text>
      {rows.map(([label, amount]) => (
        <View key={label} className="flex-row justify-between">
          <Text className="text-base text-ink-muted dark:text-ink-dark-muted">{label}</Text>
          <Text className="text-base tabular-nums text-ink dark:text-ink-dark">
            {formatVnd(amount)}
          </Text>
        </View>
      ))}
      <View className="mt-1 flex-row justify-between border-t border-line pt-2 dark:border-line-dark">
        <Text className="text-lg font-bold text-ink dark:text-ink-dark">
          {STRINGS.bill.total}
        </Text>
        <Text className="text-2xl font-bold tabular-nums text-primary dark:text-primary-dark">
          {formatVnd(result.total)}
        </Text>
      </View>
      {result.warnings.map((warning, index) => {
        const message =
          warning.code === 'PAYMENTS_MISMATCH'
            ? STRINGS.bill.paymentsMismatch
            : warning.code === 'ITEM_NO_ASSIGNEE'
              ? STRINGS.bill.itemMissingAssignee(
                  bill.items.find((item) => item.id === warning.itemId)?.name ??
                    STRINGS.bill.unnamedItem,
                )
              : warning.code === 'DISCOUNT_EXCEEDS_SUBTOTAL'
                ? STRINGS.bill.discountExceeds
                : warning.code === 'ZERO_SUBTOTAL'
                  ? STRINGS.bill.zeroSubtotal
                  : STRINGS.bill.overrideMismatch;
        return (
          <View key={`${warning.code}-${index}`} className="flex-row items-start gap-2">
            <AlertTriangle color={isDark ? '#FBBF24' : '#B45309'} size={18} />
            <Text className="flex-1 text-sm text-amber-800 dark:text-amber-300">{message}</Text>
          </View>
        );
      })}
    </View>
  );
}
