import { Text, TextInput, View } from 'react-native';
import { Chip } from '@/components/ui/Chip';
import { MoneyInput } from '@/components/ui/MoneyInput';
import { STRINGS } from '@/constants/strings';
import type { BillExtras } from '@/types';

type DiscountType = BillExtras['discount']['type'];

interface DiscountEditorProps {
  discount: BillExtras['discount'];
  discountTiming: BillExtras['discountTiming'];
  discountText: string;
  discountAmountText: string;
  onTypeChange: (type: DiscountType) => void;
  onPercentTextChange: (text: string) => void;
  onAmountTextChange: (text: string) => void;
  onTimingChange: (timing: BillExtras['discountTiming']) => void;
}

export function DiscountEditor({
  discount,
  discountTiming,
  discountText,
  discountAmountText,
  onTypeChange,
  onPercentTextChange,
  onAmountTextChange,
  onTimingChange,
}: DiscountEditorProps) {
  return (
    <View className="gap-3 rounded-2xl border border-line bg-card p-4 dark:border-line-dark dark:bg-card-dark">
      <Text className="text-lg font-semibold text-ink dark:text-ink-dark">
        {STRINGS.bill.discountType}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        <Chip
          label={STRINGS.bill.discountNone}
          selected={discount.type === 'none'}
          onPress={() => onTypeChange('none')}
        />
        <Chip
          label={STRINGS.bill.discountPercent}
          selected={discount.type === 'percent'}
          onPress={() => onTypeChange('percent')}
        />
        <Chip
          label={STRINGS.bill.discountAmount}
          selected={discount.type === 'amount'}
          onPress={() => onTypeChange('amount')}
        />
      </View>
      {discount.type === 'percent' ? (
        <TextInput
          value={discountText}
          onChangeText={onPercentTextChange}
          inputMode="decimal"
          selectTextOnFocus
          accessibilityLabel={STRINGS.bill.customPercent}
          placeholder={STRINGS.bill.customPercent}
          className="min-h-[52px] rounded-xl border border-line bg-surface px-4 text-base text-ink dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
        />
      ) : null}
      {discount.type === 'amount' ? (
        <MoneyInput
          label={STRINGS.bill.discountAmountLabel}
          value={discountAmountText}
          onChangeText={onAmountTextChange}
        />
      ) : null}
      <Text className="text-base font-medium text-ink dark:text-ink-dark">
        {STRINGS.bill.discountTiming}
      </Text>
      <View className="flex-row gap-2">
        <Chip
          label={STRINGS.bill.beforeTax}
          selected={discountTiming === 'before_tax'}
          onPress={() => onTimingChange('before_tax')}
        />
        <Chip
          label={STRINGS.bill.afterTax}
          selected={discountTiming === 'after_tax'}
          onPress={() => onTimingChange('after_tax')}
        />
      </View>
    </View>
  );
}
