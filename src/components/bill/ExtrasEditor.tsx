import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { BillStepHeader } from '@/components/bill/BillStepHeader';
import { DiscountEditor } from '@/components/bill/DiscountEditor';
import { PercentRateSection } from '@/components/bill/PercentRateSection';
import { SplitPreview } from '@/components/bill/SplitPreview';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { MoneyInput } from '@/components/ui/MoneyInput';
import { Screen } from '@/components/ui/Screen';
import { STRINGS } from '@/constants/strings';
import { formatBp } from '@/lib/money/format';
import { parseMoneyInput, parsePercentToBp } from '@/lib/money/parse';
import { useDraftBillStore } from '@/store/draftBill';
import type { BillExtras, RoundingMode, RoundingUnit } from '@/types';

const QUICK_VAT = [0, 800, 1000] as const;
const QUICK_SERVICE = [0, 500, 1000] as const;
const VAT_RATES = QUICK_VAT.map((bp, index) => ({
  bp,
  label: STRINGS.bill.vatQuick[index] ?? formatBp(bp),
}));
const SERVICE_RATES = QUICK_SERVICE.map((bp, index) => ({
  bp,
  label: STRINGS.bill.serviceQuick[index] ?? formatBp(bp),
}));
const ROUNDING_UNITS: readonly RoundingUnit[] = [0, 1000, 5000, 10000];
const ROUNDING_MODES: readonly RoundingMode[] = ['nearest', 'up', 'down'];

export function ExtrasEditor() {
  const bill = useDraftBillStore((state) => state.bill);
  const updateDraft = useDraftBillStore((state) => state.updateDraft);
  const setStep = useDraftBillStore((state) => state.setStep);
  const [vatText, setVatText] = useState(() =>
    String(bill?.extras.vatBp ? bill.extras.vatBp / 100 : ''),
  );
  const [serviceText, setServiceText] = useState(() =>
    String(bill?.extras.serviceBp ? bill.extras.serviceBp / 100 : ''),
  );
  const [discountText, setDiscountText] = useState(() =>
    bill?.extras.discount.type === 'percent' ? String(bill.extras.discount.bp / 100) : '',
  );
  const [discountAmountText, setDiscountAmountText] = useState(() =>
    bill?.extras.discount.type === 'amount' ? String(bill.extras.discount.amount) : '',
  );
  const [overrideText, setOverrideText] = useState(() =>
    bill?.extras.totalOverride === undefined ? '' : String(bill.extras.totalOverride),
  );
  const [advancedExpanded, setAdvancedExpanded] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!bill) router.replace('/bill/new');
  }, [bill]);

  if (!bill) return null;

  const updateExtras = (patch: Partial<BillExtras>) => {
    updateDraft({ extras: { ...bill.extras, ...patch } });
  };

  const commitVat = (text: string) => {
    setVatText(text);
    const bp = parsePercentToBp(text);
    if (bp === null) {
      setError(STRINGS.bill.percentInvalid);
      return;
    }
    setError('');
    updateExtras({ vatBp: bp });
  };

  const commitService = (text: string) => {
    setServiceText(text);
    const bp = parsePercentToBp(text);
    if (bp === null) {
      setError(STRINGS.bill.percentInvalid);
      return;
    }
    setError('');
    updateExtras({ serviceBp: bp });
  };

  const updateDiscountAmount = (text: string) => {
    setDiscountAmountText(text);
    const amount = parseMoneyInput(text);
    updateExtras({
      discount: { type: 'amount', amount: amount ?? 0 },
    });
  };

  const toggleOverride = () => {
    if (bill.extras.totalOverride !== undefined) {
      setOverrideText('');
      updateExtras({ totalOverride: undefined });
      return;
    }
    updateExtras({ totalOverride: 0 });
  };

  const updateOverride = (text: string) => {
    setOverrideText(text);
    const amount = parseMoneyInput(text);
    updateExtras({ totalOverride: amount ?? 0 });
  };

  const continueToPayments = () => {
    setStep('payments');
    router.push('/bill/payments');
  };

  return (
    <Screen
      contentClassName="gap-5 px-4 pb-6"
      footer={
        <View className="gap-2">
          {error ? <Text className="text-sm text-red-600 dark:text-red-400">{error}</Text> : null}
          <SplitPreview />
          <Button label={STRINGS.bill.nextToPayments} onPress={continueToPayments} />
        </View>
      }
    >
      <BillStepHeader
        title={STRINGS.bill.extrasTitle}
        hint={STRINGS.bill.hintExtras}
        currentStep={3}
        totalSteps={5}
        stepName={STRINGS.bill.stepNames.extras}
        helpScreen="extras"
      />

      <PercentRateSection
        label={STRINGS.bill.vatLabel}
        quickRates={VAT_RATES}
        selectedRate={bill.extras.vatBp}
        value={vatText}
        placeholder={STRINGS.settings.percentPlaceholder}
        onChangeText={commitVat}
        onSelectRate={(bp) => commitVat(String(bp / 100))}
      />

      <PercentRateSection
        label={STRINGS.bill.serviceLabel}
        quickRates={SERVICE_RATES}
        selectedRate={bill.extras.serviceBp}
        value={serviceText}
        placeholder={STRINGS.settings.percentPlaceholder}
        onChangeText={commitService}
        onSelectRate={(bp) => commitService(String(bp / 100))}
      />

      <DiscountEditor
        discount={bill.extras.discount}
        discountTiming={bill.extras.discountTiming}
        discountText={discountText}
        discountAmountText={discountAmountText}
        onTypeChange={(type) => {
          if (type === 'none') updateExtras({ discount: { type } });
          if (type === 'percent') {
            updateExtras({ discount: { type, bp: parsePercentToBp(discountText) ?? 0 } });
          }
          if (type === 'amount') {
            updateExtras({
              discount: { type, amount: parseMoneyInput(discountAmountText) ?? 0 },
            });
          }
        }}
        onPercentTextChange={(text) => {
          setDiscountText(text);
          const bp = parsePercentToBp(text);
          if (bp === null) {
            setError(STRINGS.bill.percentInvalid);
            return;
          }
          setError('');
          updateExtras({ discount: { type: 'percent', bp } });
        }}
        onAmountTextChange={updateDiscountAmount}
        onTimingChange={(discountTiming) => updateExtras({ discountTiming })}
      />

      <View className="gap-3 rounded-2xl border border-line bg-card p-4 dark:border-line-dark dark:bg-card-dark">
        <Text className="text-lg font-semibold text-ink dark:text-ink-dark">
          {STRINGS.bill.roundingTitle}
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {ROUNDING_UNITS.map((unit) => (
            <Chip
              key={unit}
              label={unit === 0 ? STRINGS.bill.roundingNone : STRINGS.settings.roundingUnits[unit]}
              selected={bill.rounding.unit === unit}
              onPress={() => updateDraft({ rounding: { ...bill.rounding, unit } })}
            />
          ))}
        </View>
        <View className="flex-row flex-wrap gap-2">
          {ROUNDING_MODES.map((mode) => (
            <Chip
              key={mode}
              label={
                mode === 'nearest'
                  ? STRINGS.bill.roundingNearest
                  : mode === 'up'
                    ? STRINGS.bill.roundingUp
                    : STRINGS.bill.roundingDown
              }
              selected={bill.rounding.mode === mode}
              onPress={() => updateDraft({ rounding: { ...bill.rounding, mode } })}
            />
          ))}
        </View>
      </View>

      <Button
        label={STRINGS.bill.advancedOptions}
        variant="secondary"
        onPress={() => setAdvancedExpanded((expanded) => !expanded)}
      />
      {advancedExpanded ? (
        <View className="gap-3 rounded-2xl border border-line bg-card p-4 dark:border-line-dark dark:bg-card-dark">
          <Chip
            label={STRINGS.bill.enableOverride}
            selected={bill.extras.totalOverride !== undefined}
            onPress={toggleOverride}
          />
          {bill.extras.totalOverride !== undefined ? (
            <MoneyInput
              label={STRINGS.bill.overrideLabel}
              value={overrideText}
              onChangeText={updateOverride}
            />
          ) : null}
        </View>
      ) : null}
    </Screen>
  );
}
