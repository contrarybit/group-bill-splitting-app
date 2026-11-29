import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Text, Keyboard } from 'react-native';
import { BillItemRow } from '@/components/bill/BillItemRow';
import { BillStepHeader } from '@/components/bill/BillStepHeader';
import { ItemsEntryFooter } from '@/components/bill/ItemsEntryFooter';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { STRINGS } from '@/constants/strings';
import { newId } from '@/lib/id';
import { useUndo } from '@/hooks/useUndo';
import { useHaptics } from '@/hooks/useHaptics';
import { useDraftBillStore } from '@/store/draftBill';
import { sortMembers, useMembersStore } from '@/store/members';
import { useSettingsStore } from '@/store/settings';
import { useSplitResult } from '@/hooks/useSplitResult';
import { parseMoneyInput } from '@/lib/money/parse';
import type { BillItem, Payment } from '@/types';

export function ItemsEditor() {
  const bill = useDraftBillStore((state) => state.bill);
  const updateItem = useDraftBillStore((state) => state.updateItem);
  const removeItem = useDraftBillStore((state) => state.removeItem);
  const restoreItem = useDraftBillStore((state) => state.restoreItem);
  const setPayments = useDraftBillStore((state) => state.setPayments);
  const primaryPayerId = useDraftBillStore((state) => state.primaryPayerId);
  const setPaymentMode = useDraftBillStore((state) => state.setPaymentMode);
  const defaultAllAssignees = useSettingsStore((state) => state.defaultAllAssignees);
  const members = sortMembers(useMembersStore((state) => state.members));
  const { getItemSubtotal } = useSplitResult();
  const undo = useUndo();
  const haptics = useHaptics();
  const listRef = useRef<FlatList<BillItem>>(null);
  const nameRefs = useRef(new Map<string, { focus: () => void }>());
  const priceRefs = useRef(new Map<string, { focus: () => void }>());
  const [activePriceItemId, setActivePriceItemId] = useState<string>();
  const [priceTexts, setPriceTexts] = useState<Record<string, string>>(() =>
    Object.fromEntries((bill?.items ?? []).map((item) => [item.id, String(item.unitPrice || '')])),
  );

  const participantMembers = useMemo(
    () =>
      bill?.participantIds
        .map((id) => members.find((member) => member.id === id))
        .filter((member) => member !== undefined) ?? [],
    [bill?.participantIds, members],
  );

  useEffect(() => {
    if (!bill) router.replace('/bill/new');
  }, [bill]);

  if (!bill) return null;

  const makeItem = (): BillItem => ({
    id: newId(),
    name: '',
    unitPrice: 0,
    quantity: 1,
    assigneeIds: defaultAllAssignees ? [...bill.participantIds] : [],
  });

  const addItem = (focusName = false) => {
    const item = makeItem();
    setPriceTexts((current) => ({ ...current, [item.id]: '' }));
    updateItem(item);
    if (focusName) {
      requestAnimationFrame(() => {
        listRef.current?.scrollToEnd({ animated: true });
        requestAnimationFrame(() => nameRefs.current.get(item.id)?.focus());
      });
    }
  };

  const changeItem = (item: BillItem) => {
    updateItem(item);
    const sourceAmount = getItemSubtotal(item);
    const currentPayments = useDraftBillStore.getState().bill?.payments ?? [];
    if (currentPayments.some((payment) => payment.sourceItemId === item.id)) {
      setPayments(
        currentPayments.map((payment) =>
          payment.sourceItemId === item.id ? { ...payment, amount: sourceAmount } : payment,
        ),
      );
    }
  };

  const changePriceText = (item: BillItem, text: string) => {
    setPriceTexts((current) => ({ ...current, [item.id]: text }));
    const parsedAmount = parseMoneyInput(text);
    changeItem({ ...item, unitPrice: parsedAmount ?? 0 });
  };

  const quickPay = (item: BillItem, memberId: string | undefined) => {
    const amount = getItemSubtotal(item);
    const currentPayments = useDraftBillStore.getState().bill?.payments ?? [];
    const withoutItemPayment = currentPayments.filter(
      (payment) => payment.sourceItemId !== item.id,
    );
    if (memberId) {
      const payment: Payment = { memberId, amount, sourceItemId: item.id };
      setPayments([...withoutItemPayment, payment]);
      if (memberId !== primaryPayerId) setPaymentMode('multiple');
    } else {
      setPayments(withoutItemPayment);
    }
    haptics.light();
  };

  const deleteItem = (item: BillItem) => {
    const currentBill = useDraftBillStore.getState().bill;
    if (!currentBill) return;
    const index = currentBill.items.findIndex((entry) => entry.id === item.id);
    const linkedPayments = currentBill.payments.filter(
      (payment) => payment.sourceItemId === item.id,
    );
    removeItem(item.id);
    haptics.light();
    undo.show(STRINGS.bill.itemDeleted, () => {
      restoreItem(item, index, linkedPayments);
    });
  };

  const toggleAssignee = (item: BillItem, memberId: string) => {
    const assigneeIds = item.assigneeIds.includes(memberId)
      ? item.assigneeIds.filter((id) => id !== memberId)
      : [...item.assigneeIds, memberId];
    changeItem({ ...item, assigneeIds });
    haptics.light();
  };

  const continueToExtras = () => {
    undo.dismiss();
    setActivePriceItemId(undefined);
    Keyboard.dismiss();
    useDraftBillStore.getState().setStep('extras');
    router.push('/bill/extras');
  };

  const addNextItem = () => {
    const index = bill.items.findIndex((item) => item.id === activePriceItemId);
    const nextItem = bill.items[index + 1];
    if (nextItem) {
      nameRefs.current.get(nextItem.id)?.focus();
      return;
    }
    addItem(true);
  };

  const canContinue =
    bill.items.length > 0 && bill.items.every((item) => item.assigneeIds.length > 0);

  return (
    <Screen
      scroll={false}
      contentClassName="flex-1 px-4"
      footer={
        <ItemsEntryFooter
          hasActivePriceInput={Boolean(activePriceItemId)}
          canContinue={canContinue}
          validationMessage={
            bill.items.length === 0
              ? STRINGS.bill.itemsRequired
              : STRINGS.bill.itemMissingAssignee(
                  bill.items.find((item) => item.assigneeIds.length === 0)?.name ||
                    STRINGS.bill.unnamedItem,
                )
          }
          snackbarVisible={undo.visible}
          snackbarMessage={undo.message}
          hasUndo={undo.hasUndo}
          onUndo={undo.triggerUndo}
          onDismissSnackbar={undo.dismiss}
          onAppend={(suffix) => {
            if (!activePriceItemId) return;
            const item = bill.items.find((entry) => entry.id === activePriceItemId);
            if (!item) return;
            changePriceText(
              item,
              `${priceTexts[item.id] ?? String(item.unitPrice || '')}${suffix}`,
            );
          }}
          onNextItem={addNextItem}
          onContinue={continueToExtras}
        />
      }
    >
      <BillStepHeader
        title={STRINGS.bill.itemsTitle}
        hint={STRINGS.bill.hintItems}
        currentStep={2}
        totalSteps={5}
        stepName={STRINGS.bill.stepNames.amount}
        helpScreen="items"
      />
      <FlatList
        ref={listRef}
        data={bill.items}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        contentContainerClassName="pb-4"
        ListHeaderComponent={
          <Button
            label={STRINGS.bill.addItem}
            variant="secondary"
            className="mb-3"
            onPress={() => addItem(true)}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Text className="text-3xl">🍲</Text>}
            title={STRINGS.bill.itemsTitle}
            description={STRINGS.bill.itemsEmpty}
            actionLabel={STRINGS.bill.addItem}
            onAction={() => addItem(true)}
          />
        }
        renderItem={({ item }) => {
          const linkedPayment = bill.payments.find((payment) => payment.sourceItemId === item.id);
          return (
            <BillItemRow
              item={item}
              priceText={priceTexts[item.id] ?? String(item.unitPrice || '')}
              members={participantMembers}
              payers={members}
              paidById={linkedPayment?.memberId}
              onChange={changeItem}
              onDelete={() => deleteItem(item)}
              onQuickPay={(memberId) => quickPay(item, memberId)}
              onToggleAssignee={(memberId) => toggleAssignee(item, memberId)}
              onAssignAll={() => changeItem({ ...item, assigneeIds: [...bill.participantIds] })}
              onNameSubmit={() => priceRefs.current.get(item.id)?.focus()}
              onPriceFocus={() => setActivePriceItemId(item.id)}
              onPriceTextChange={(text) => changePriceText(item, text)}
              nameRef={(ref) => {
                if (ref) nameRefs.current.set(item.id, ref);
                else nameRefs.current.delete(item.id);
              }}
              priceRef={(ref) => {
                if (ref) priceRefs.current.set(item.id, ref);
                else priceRefs.current.delete(item.id);
              }}
            />
          );
        }}
      />
    </Screen>
  );
}
