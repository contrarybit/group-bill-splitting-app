import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { BillStepHeader } from '@/components/bill/BillStepHeader';
import { SplitPreview } from '@/components/bill/SplitPreview';
import { Button } from '@/components/ui/Button';
import { MoneyInput } from '@/components/ui/MoneyInput';
import { NumPad } from '@/components/ui/NumPad';
import { Screen } from '@/components/ui/Screen';
import { STRINGS } from '@/constants/strings';
import { formatVnd } from '@/lib/money/format';
import { parseMoneyInput } from '@/lib/money/parse';
import { useDraftBillStore } from '@/store/draftBill';
import { useSplitResult } from '@/hooks/useSplitResult';

export default function EqualBillScreen() {
  const bill = useDraftBillStore((state) => state.bill);
  const updateDraft = useDraftBillStore((state) => state.updateDraft);
  const setStep = useDraftBillStore((state) => state.setStep);
  const [amountText, setAmountText] = useState(() =>
    bill?.equalSubtotal ? String(bill.equalSubtotal) : '',
  );
  const { result } = useSplitResult();

  useEffect(() => {
    if (!bill) router.replace('/bill/new');
  }, [bill]);

  if (!bill || !result) return null;

  const onAmountChange = (value: string) => {
    setAmountText(value);
    const amount = parseMoneyInput(value);
    updateDraft({ equalSubtotal: amount ?? 0 });
  };

  const next = () => {
    setStep('extras');
    router.push('/bill/extras');
  };

  return (
    <Screen
      contentClassName="gap-5 px-4 pb-6"
      footer={<Button label={STRINGS.bill.nextToExtras} onPress={next} />}
    >
      <BillStepHeader
        title={STRINGS.bill.equalTitle}
        hint={STRINGS.bill.hintEqual}
        currentStep={2}
        totalSteps={5}
        stepName={STRINGS.bill.stepNames.amount}
        helpScreen="equal"
      />
      <MoneyInput
        label={STRINGS.bill.totalAmount}
        value={amountText}
        onChangeText={onAmountChange}
        large
      />
      <NumPad
        onKey={(key) => onAmountChange(key === 'k' ? `${amountText}k` : `${amountText}${key}`)}
        onDelete={() => onAmountChange(amountText.slice(0, -1))}
      />
      <View className="rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-950">
        <Text className="text-sm font-medium text-ink-muted dark:text-ink-dark-muted">
          {STRINGS.bill.perPerson}
        </Text>
        <Text className="mt-1 text-2xl font-bold tabular-nums text-primary dark:text-primary-dark">
          {formatVnd(result.shares[0]?.raw ?? 0)}
        </Text>
      </View>
      <SplitPreview />
    </Screen>
  );
}
