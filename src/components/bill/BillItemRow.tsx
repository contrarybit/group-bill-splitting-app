import { Minus, Plus } from 'lucide-react-native';
import { memo } from 'react';
import { Pressable, ScrollView, Text, TextInput, View, useColorScheme } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { STRINGS } from '@/constants/strings';
import type { BillItem, Member } from '@/types';

interface BillItemRowProps {
  item: BillItem;
  priceText: string;
  members: Member[];
  payers: Member[];
  paidById?: string;
  onChange: (item: BillItem) => void;
  onDelete: () => void;
  onQuickPay: (memberId: string | undefined) => void;
  onToggleAssignee: (memberId: string) => void;
  onAssignAll: () => void;
  onNameSubmit: () => void;
  onPriceFocus: () => void;
  onPriceTextChange: (text: string) => void;
  nameRef: (ref: { focus: () => void } | null) => void;
  priceRef: (ref: { focus: () => void } | null) => void;
}

function BillItemRowComponent({
  item,
  priceText,
  members,
  payers,
  paidById,
  onChange,
  onDelete,
  onQuickPay,
  onToggleAssignee,
  onAssignAll,
  onNameSubmit,
  onPriceFocus,
  onPriceTextChange,
  nameRef,
  priceRef,
}: BillItemRowProps) {
  const isDark = useColorScheme() === 'dark';

  const updateQuantity = (delta: number) => {
    const quantity = Math.max(1, item.quantity + delta);
    onChange({ ...item, quantity });
  };

  const selectQuickPayer = (memberId: string) => {
    onQuickPay(paidById === memberId ? undefined : memberId);
  };

  return (
    <View
      testID={`bill-item-${item.id}`}
      className="mb-3 gap-3 rounded-2xl border border-line bg-card p-4 dark:border-line-dark dark:bg-card-dark"
    >
      <View className="flex-row gap-2">
        <TextInput
          ref={nameRef}
          value={item.name}
          onChangeText={(name) => onChange({ ...item, name })}
          onSubmitEditing={onNameSubmit}
          returnKeyType="next"
          blurOnSubmit={false}
          autoCapitalize="words"
          autoCorrect={false}
          placeholder={STRINGS.bill.itemNamePlaceholder}
          accessibilityLabel={STRINGS.bill.itemName}
          className="min-h-[52px] flex-1 rounded-xl border border-line bg-surface px-3 text-base text-ink dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
        />
        <TextInput
          ref={priceRef}
          value={priceText}
          onFocus={onPriceFocus}
          onChangeText={onPriceTextChange}
          inputMode="numeric"
          selectTextOnFocus
          placeholder={STRINGS.bill.itemPricePlaceholder}
          accessibilityLabel={STRINGS.bill.itemPrice}
          className="min-h-[52px] w-28 rounded-xl border border-line bg-surface px-3 text-base text-ink dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
        />
      </View>

      <View className="flex-row items-center justify-between">
        <Text className="text-base font-medium text-ink dark:text-ink-dark">
          {STRINGS.bill.quantity}
        </Text>
        <View className="flex-row items-center gap-3">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={STRINGS.bill.decreaseQuantity}
            accessibilityState={{ disabled: item.quantity <= 1 }}
            disabled={item.quantity <= 1}
            onPress={() => updateQuantity(-1)}
            className="h-12 w-12 items-center justify-center rounded-full border border-line dark:border-line-dark"
          >
            <Minus color={isDark ? '#E2E8F0' : '#0F172A'} size={18} />
          </Pressable>
          <Text className="min-w-[32px] text-center text-lg font-semibold tabular-nums text-ink dark:text-ink-dark">
            {item.quantity}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={STRINGS.bill.increaseQuantity}
            onPress={() => updateQuantity(1)}
            className="h-12 w-12 items-center justify-center rounded-full border border-line dark:border-line-dark"
          >
            <Plus color={isDark ? '#E2E8F0' : '#0F172A'} size={18} />
          </Pressable>
        </View>
      </View>

      <View className="gap-2">
        <Button
          label={STRINGS.bill.allAssignees}
          variant="secondary"
          onPress={onAssignAll}
        />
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
              accessibilityLabel={STRINGS.bill.assigneeAccessibility(member.name)}
              selected={item.assigneeIds.includes(member.id)}
              onPress={() => onToggleAssignee(member.id)}
            />
          ))}
        </ScrollView>
      </View>

      <View className="gap-2 border-t border-line pt-3 dark:border-line-dark">
        <Text className="text-sm font-medium text-ink-muted dark:text-ink-dark-muted">
          {STRINGS.bill.paidBy}
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2"
          keyboardShouldPersistTaps="handled"
        >
          {payers.map((member) => (
            <Chip
              key={member.id}
              label={member.name}
              accessibilityLabel={STRINGS.bill.payerAccessibility(member.name)}
              selected={paidById === member.id}
              onPress={() => selectQuickPayer(member.id)}
            />
          ))}
        </ScrollView>
      </View>

      <Button
        label={STRINGS.bill.removeItem}
        variant="ghost"
        onPress={onDelete}
        className="self-start px-2"
      />
    </View>
  );
}

export const BillItemRow = memo(BillItemRowComponent);
