import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { BillStepHeader } from '@/components/bill/BillStepHeader';
import { SplitPreview } from '@/components/bill/SplitPreview';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { MoneyInput } from '@/components/ui/MoneyInput';
import { Screen } from '@/components/ui/Screen';
import { STRINGS } from '@/constants/strings';
import { formatVnd } from '@/lib/money/format';
import { parseMoneyInput } from '@/lib/money/parse';
import { useSplitResult } from '@/hooks/useSplitResult';
import { useDraftBillStore } from '@/store/draftBill';
import { sortMembers, useMembersStore } from '@/store/members';
import type { Payment } from '@/types';

export function PaymentsEditor() {
  const bill = useDraftBillStore((state) => state.bill);
  const primaryPayerId = useDraftBillStore((state) => state.primaryPayerId);
  const paymentMode = useDraftBillStore((state) => state.paymentMode);
  const setPaymentMode = useDraftBillStore((state) => state.setPaymentMode);
  const setPrimaryPayerId = useDraftBillStore((state) => state.setPrimaryPayerId);
  const setPayments = useDraftBillStore((state) => state.setPayments);
  const members = sortMembers(useMembersStore((state) => state.members));
  const { result } = useSplitResult();
  const [paymentTexts, setPaymentTexts] = useState<Record<string, string>>({});
  const [inputError, setInputError] = useState(false);

  const payerOptions = useMemo(() => {
    const ids = new Set([
      ...(bill?.participantIds ?? []),
      ...(bill?.payments.map((payment) => payment.memberId) ?? []),
      ...(primaryPayerId ? [primaryPayerId] : []),
    ]);
    return members.filter((member) => ids.has(member.id));
  }, [bill, members, primaryPayerId]);

  useEffect(() => {
    if (!bill) {
      router.replace('/bill/new');
      return;
    }
    if (
      bill &&
      result &&
      paymentMode === 'single' &&
      primaryPayerId &&
      result.paymentDifference > 0 &&
      bill.payments.every((payment) => payment.memberId === primaryPayerId)
    ) {
      const remainder: Payment = {
        memberId: primaryPayerId,
        amount: result.paymentDifference,
      };
      setPayments([...bill.payments, remainder]);
    }
  }, [bill, paymentMode, primaryPayerId, result, setPayments]);

  if (!bill || !result) return null;

  const setMemberAmount = (memberId: string, text: string) => {
    setPaymentTexts((current) => ({ ...current, [memberId]: text }));
    const amount = parseMoneyInput(text);
    if (text && amount === null) {
      setInputError(true);
      return;
    }
    setInputError(false);
    const payments = bill.payments.filter((payment) => payment.memberId !== memberId);
    if (amount !== null && amount > 0) {
      payments.push({ memberId, amount });
    }
    setPayments(payments);
  };

  const fillRemaining = () => {
    if (!primaryPayerId || result.paymentDifference <= 0) return;
    setPayments([...bill.payments, { memberId: primaryPayerId, amount: result.paymentDifference }]);
    setPaymentTexts({});
  };

  const setSinglePayer = () => {
    if (!primaryPayerId) return;
    setPaymentMode('single');
    setPayments([{ memberId: primaryPayerId, amount: result.total }]);
    setPaymentTexts({ [primaryPayerId]: String(result.total) });
  };

  const choosePrimaryPayer = (memberId: string) => {
    setPrimaryPayerId(memberId);
    if (paymentMode === 'single') {
      setPayments([{ memberId, amount: result.total }]);
      setPaymentTexts({ [memberId]: String(result.total) });
    }
  };

  const finish = () => router.push('/bill/summary');

  const shareAmount = (memberId: string): number =>
    result.shares.find((share) => share.memberId === memberId)?.paid ?? 0;

  return (
    <Screen
      contentClassName="gap-5 px-4 pb-6"
      footer={
        <View className="gap-2">
          {inputError ? (
            <Text className="text-sm text-red-600 dark:text-red-400">
              {STRINGS.bill.inputError}
            </Text>
          ) : null}
          <SplitPreview />
          <Button label={STRINGS.bill.nextToSummary} onPress={finish} />
        </View>
      }
    >
      <BillStepHeader
        title={STRINGS.bill.paymentsTitle}
        hint={STRINGS.bill.hintPayments}
        currentStep={4}
        totalSteps={5}
        stepName={STRINGS.bill.stepNames.payments}
        helpScreen="payments"
      />

      <View className="gap-3 rounded-2xl border border-line bg-card p-4 dark:border-line-dark dark:bg-card-dark">
        <View className="flex-row flex-wrap gap-2">
          <Chip
            label={STRINGS.bill.singlePayer}
            selected={paymentMode === 'single'}
            onPress={setSinglePayer}
          />
          <Chip
            label={STRINGS.bill.multiplePayers}
            selected={paymentMode === 'multiple'}
            onPress={() => setPaymentMode('multiple')}
          />
        </View>

        <Text className="text-base font-medium text-ink dark:text-ink-dark">
          {STRINGS.bill.payerTitle}
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {members.map((member) => (
            <Chip
              key={member.id}
              label={member.name}
              selected={primaryPayerId === member.id}
              onPress={() => choosePrimaryPayer(member.id)}
            />
          ))}
        </View>

        {paymentMode === 'single' ? (
          primaryPayerId ? (
            <View className="gap-3">
              <MoneyInput
                label={STRINGS.bill.paidAmount}
                value={paymentTexts[primaryPayerId] ?? String(shareAmount(primaryPayerId) || '')}
                onChangeText={(text) => setMemberAmount(primaryPayerId, text)}
              />
              <Button
                label={STRINGS.bill.payerTotalAction}
                variant="secondary"
                onPress={setSinglePayer}
              />
            </View>
          ) : (
            <Text className="text-sm text-red-600 dark:text-red-400">
              {STRINGS.bill.primaryPayerRequired}
            </Text>
          )
        ) : (
          <View className="gap-3">
            {payerOptions.map((member) => (
              <MoneyInput
                key={member.id}
                label={member.name}
                value={paymentTexts[member.id] ?? String(shareAmount(member.id) || '')}
                onChangeText={(text) => setMemberAmount(member.id, text)}
              />
            ))}
            <Text className="text-base font-semibold tabular-nums text-ink dark:text-ink-dark">
              {STRINGS.bill.paymentBalance(formatVnd(result.paymentDifference))}
            </Text>
            <Button
              label={STRINGS.bill.fillRemaining}
              variant="secondary"
              onPress={fillRemaining}
              disabled={!primaryPayerId || result.paymentDifference <= 0}
            />
          </View>
        )}
      </View>
    </Screen>
  );
}
