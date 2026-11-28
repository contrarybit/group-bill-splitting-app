import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { SummaryView } from '@/components/bill/SummaryView';
import { useHaptics } from '@/hooks/useHaptics';
import { useSplitResult } from '@/hooks/useSplitResult';
import { useDraftBillStore } from '@/store/draftBill';
import { useHistoryStore } from '@/store/history';
import { useMembersStore } from '@/store/members';

export default function BillSummaryScreen() {
  const bill = useDraftBillStore((state) => state.bill);
  const clearDraft = useDraftBillStore((state) => state.clearDraft);
  const addBill = useHistoryStore((state) => state.addBill);
  const members = useMembersStore((state) => state.members);
  const touchMembers = useMembersStore((state) => state.touchMembers);
  const { result } = useSplitResult();
  const haptics = useHaptics();

  const memberSnapshots = useMemo(() => {
    const ids = new Set([
      ...(bill?.participantIds ?? []),
      ...(bill?.payments.map((payment) => payment.memberId) ?? []),
      ...(result?.shares.map((share) => share.memberId) ?? []),
    ]);
    return Object.fromEntries(
      [...ids].map((id) => [id, { name: members.find((member) => member.id === id)?.name ?? id }]),
    );
  }, [bill, members, result]);

  const payerBanks = useMemo(() => {
    const banks = Object.fromEntries(
      members.flatMap((member) => (member.bank ? [[member.id, member.bank]] : [])),
    );
    return banks;
  }, [members]);

  useEffect(() => {
    if (!bill) router.replace('/bill/new');
  }, [bill]);

  if (!bill || !result) return null;

  const saveAndFinish = () => {
    const completedBill = {
      ...bill,
      status: 'completed' as const,
      updatedAt: Date.now(),
      snapshot: { members: memberSnapshots, payerBanks, result },
    };
    addBill(completedBill);
    touchMembers([...new Set([...bill.participantIds, ...bill.payments.map((p) => p.memberId)])]);
    clearDraft();
    haptics.success();
    router.replace('/(tabs)/history');
  };

  return (
    <SummaryView
      bill={bill}
      result={result}
      members={memberSnapshots}
      payerBanks={payerBanks}
      onSave={saveAndFinish}
    />
  );
}
