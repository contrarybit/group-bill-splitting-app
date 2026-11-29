import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { BillStepHeader } from '@/components/bill/BillStepHeader';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { STRINGS } from '@/constants/strings';
import { sortMembers, useMembersStore } from '@/store/members';
import { useSettingsStore } from '@/store/settings';
import { useDraftBillStore } from '@/store/draftBill';
import { createSampleBill } from '@/lib/sampleBill';
import type { BillMode } from '@/types';

export default function NewBillScreen() {
  const members = sortMembers(useMembersStore((state) => state.members));
  const defaultPayerId = useSettingsStore((state) => state.defaultPayerId);
  const rounding = useSettingsStore((state) => state.rounding);
  const vatBp = useSettingsStore((state) => state.defaultVatBp);
  const serviceBp = useSettingsStore((state) => state.defaultServiceBp);
  const startDraft = useDraftBillStore((state) => state.startDraft);
  const setStep = useDraftBillStore((state) => state.setStep);
  const replaceDraft = useDraftBillStore((state) => state.replaceDraft);
  const setPaymentMode = useDraftBillStore((state) => state.setPaymentMode);
  const hasDraft = useDraftBillStore((state) => state.bill !== null);
  const addMember = useMembersStore((state) => state.addMember);
  const [participantIds, setParticipantIds] = useState<string[]>([]);
  const [payerId, setPayerId] = useState<string | undefined>(
    () => members.find((member) => member.id === defaultPayerId)?.id ?? members[0]?.id,
  );
  const [mode, setMode] = useState<BillMode>('itemized');
  const [error, setError] = useState('');

  const toggleParticipant = (memberId: string) => {
    setParticipantIds((current) =>
      current.includes(memberId) ? current.filter((id) => id !== memberId) : [...current, memberId],
    );
    setError('');
  };

  const selectFrequentMembers = () => {
    setParticipantIds(members.filter((member) => member.isFrequent).map((member) => member.id));
    setError('');
  };

  const continueToBill = () => {
    if (participantIds.length === 0) {
      setError(STRINGS.bill.noParticipants);
      return;
    }
    if (!payerId || !members.some((member) => member.id === payerId)) {
      setError(STRINGS.bill.selectPayer);
      return;
    }
    if (participantIds.length === 1 && participantIds[0] === payerId) {
      setError(STRINGS.bill.needTransfer);
      return;
    }

    startDraft({
      participantIds,
      primaryPayerId: payerId,
      mode,
      rounding,
      extras: {
        vatBp,
        serviceBp,
        discount: { type: 'none' },
        discountTiming: 'before_tax',
      },
    });
    const nextStep = mode === 'equal' ? 'equal' : 'items';
    setStep(nextStep);
    router.push(mode === 'equal' ? '/bill/equal' : '/bill/items');
  };

  const loadExample = () => {
    const memberIds = STRINGS.bill.samplePeople.map((name) => {
      const current = useMembersStore.getState().members.find((member) => member.name === name);
      return current?.id ?? addMember(name).member.id;
    });
    const [first, second, third, fourth, fifth] = memberIds;
    if (!first || !second || !third || !fourth || !fifth) return;
    const sampleIds: [string, string, string, string, string] = [
      first,
      second,
      third,
      fourth,
      fifth,
    ];
    replaceDraft(createSampleBill(sampleIds));
    useDraftBillStore.getState().setPrimaryPayerId(sampleIds[0]);
    setPaymentMode('multiple');
    setStep('items');
    router.replace('/bill/items');
  };

  return (
    <Screen
      footer={
        <View className="gap-2">
          {error ? <Text className="text-sm text-red-600 dark:text-red-400">{error}</Text> : null}
          <Button
            label={mode === 'equal' ? STRINGS.bill.nextToEqual : STRINGS.bill.nextToItems}
            onPress={continueToBill}
          />
        </View>
      }
      contentClassName="px-4 pb-6"
    >
      <BillStepHeader
        title={STRINGS.bill.newTitle}
        hint={STRINGS.bill.hintNew}
        currentStep={1}
        totalSteps={5}
        stepName={STRINGS.bill.stepNames.participants}
        helpScreen="newBill"
      />
      {members.length === 0 ? (
        <EmptyState
          icon={<Text className="text-3xl">👥</Text>}
          title={STRINGS.bill.noMembersTitle}
          description={STRINGS.bill.noMembersDesc}
          actionLabel={STRINGS.bill.manageMembers}
          onAction={() => router.push('/(tabs)/members')}
        />
      ) : (
        <>
          <View className="mb-6 rounded-2xl border border-line bg-card p-4 dark:border-line-dark dark:bg-card-dark">
            <Text className="text-lg font-semibold text-ink dark:text-ink-dark">
              {STRINGS.bill.participantTitle}
            </Text>
            <Text className="mb-3 mt-1 text-base text-ink-muted dark:text-ink-dark-muted">
              {STRINGS.bill.participantHint}
            </Text>
            <Button
              label={STRINGS.bill.chooseFrequent}
              variant="secondary"
              onPress={selectFrequentMembers}
              className="mb-3"
            />
            <View className="flex-row flex-wrap gap-2">
              {members.map((member) => (
                <Chip
                  key={member.id}
                  label={`${member.isFrequent ? '⭐ ' : ''}${member.name}`}
                  selected={participantIds.includes(member.id)}
                  onPress={() => toggleParticipant(member.id)}
                />
              ))}
            </View>
          </View>

          <View className="mb-6 rounded-2xl border border-line bg-card p-4 dark:border-line-dark dark:bg-card-dark">
            <Text className="mb-3 text-lg font-semibold text-ink dark:text-ink-dark">
              {STRINGS.bill.payerTitle}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2"
              keyboardShouldPersistTaps="handled"
            >
              {members.map((member) => (
                <Chip
                  key={member.id}
                  label={member.name}
                  selected={payerId === member.id}
                  onPress={() => {
                    setPayerId(member.id);
                    setError('');
                  }}
                />
              ))}
            </ScrollView>
          </View>
        </>
      )}

      <View className="mb-4 gap-3">
        <Text className="text-lg font-semibold text-ink dark:text-ink-dark">
          {STRINGS.bill.modeTitle}
        </Text>
        <Pressable
          accessibilityRole="radio"
          accessibilityState={{ checked: mode === 'equal' }}
          onPress={() => setMode('equal')}
          className={`min-h-[88px] justify-center rounded-2xl border p-4 ${
            mode === 'equal'
              ? 'border-primary bg-emerald-50 dark:border-primary-dark dark:bg-emerald-950'
              : 'border-line bg-card dark:border-line-dark dark:bg-card-dark'
          }`}
        >
          <Text className="text-lg font-semibold text-ink dark:text-ink-dark">
            {STRINGS.bill.modeEqual}
          </Text>
          <Text className="mt-1 text-base text-ink-muted dark:text-ink-dark-muted">
            {STRINGS.bill.modeEqualDescription}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="radio"
          accessibilityState={{ checked: mode === 'itemized' }}
          onPress={() => setMode('itemized')}
          className={`min-h-[88px] justify-center rounded-2xl border p-4 ${
            mode === 'itemized'
              ? 'border-primary bg-emerald-50 dark:border-primary-dark dark:bg-emerald-950'
              : 'border-line bg-card dark:border-line-dark dark:bg-card-dark'
          }`}
        >
          <Text className="text-lg font-semibold text-ink dark:text-ink-dark">
            {STRINGS.bill.modeItemized}
          </Text>
          <Text className="mt-1 text-base text-ink-muted dark:text-ink-dark-muted">
            {STRINGS.bill.modeItemizedDescription}
          </Text>
        </Pressable>
        <Button
          label={STRINGS.bill.sampleCta}
          variant="secondary"
          onPress={loadExample}
          disabled={hasDraft}
        />
        {hasDraft ? (
          <Text className="text-sm text-ink-muted dark:text-ink-dark-muted">
            {STRINGS.bill.sampleUnavailable}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}
