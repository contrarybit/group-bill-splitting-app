import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { BillStepHeader } from '@/components/bill/BillStepHeader';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { STRINGS } from '@/constants/strings';
import { sortMembers, useMembersStore } from '@/store/members';
import { useSettingsStore } from '@/store/settings';
import { useDraftBillStore } from '@/store/draftBill';
import type { BillMode } from '@/types';

export default function NewBillScreen() {
  const members = sortMembers(useMembersStore((state) => state.members));
  const defaultPayerId = useSettingsStore((state) => state.defaultPayerId);
  const rounding = useSettingsStore((state) => state.rounding);
  const vatBp = useSettingsStore((state) => state.defaultVatBp);
  const serviceBp = useSettingsStore((state) => state.defaultServiceBp);
  const startDraft = useDraftBillStore((state) => state.startDraft);
  const setStep = useDraftBillStore((state) => state.setStep);
  const [participantIds, setParticipantIds] = useState<string[]>([]);
  const [payerId, setPayerId] = useState<string | undefined>(
    () => members.find((member) => member.id === defaultPayerId)?.id ?? members[0]?.id,
  );
  const [mode, setMode] = useState<BillMode>('itemized');
  const [error, setError] = useState('');

  const toggleParticipant = (memberId: string) => {
    setParticipantIds((current) =>
      current.includes(memberId)
        ? current.filter((id) => id !== memberId)
        : [...current, memberId],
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

  if (members.length === 0) {
    return (
      <Screen>
        <BillStepHeader title={STRINGS.bill.newTitle} step={STRINGS.bill.step(1, 4)} />
        <EmptyState
          icon={<Text className="text-3xl">👥</Text>}
          title={STRINGS.bill.noMembersTitle}
          description={STRINGS.bill.noMembersDesc}
          actionLabel={STRINGS.bill.manageMembers}
          onAction={() => router.push('/(tabs)/members')}
        />
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <View className="gap-2">
          {error ? <Text className="text-sm text-red-600 dark:text-red-400">{error}</Text> : null}
          <Button label={STRINGS.common.continue} onPress={continueToBill} />
        </View>
      }
      contentClassName="px-4 pb-6"
    >
      <BillStepHeader title={STRINGS.bill.newTitle} step={STRINGS.bill.step(1, 4)} />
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

      <View className="mb-6 rounded-2xl border border-line bg-card p-4 dark:border-line-dark dark:bg-card-dark">
        <Text className="mb-3 text-lg font-semibold text-ink dark:text-ink-dark">
          {STRINGS.bill.modeTitle}
        </Text>
        <View className="flex-row gap-2">
          <Chip
            label={STRINGS.bill.modeEqual}
            selected={mode === 'equal'}
            onPress={() => setMode('equal')}
          />
          <Chip
            label={STRINGS.bill.modeItemized}
            selected={mode === 'itemized'}
            onPress={() => setMode('itemized')}
          />
        </View>
      </View>
    </Screen>
  );
}
