import { useState } from 'react';
import { Modal, ScrollView, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Screen } from '@/components/ui/Screen';
import { BANKS } from '@/constants/banks';
import { STRINGS } from '@/constants/strings';
import { toUpperNoAccent } from '@/lib/id';
import type { BankAccount, Member } from '@/types';

interface EditMemberSheetProps {
  member: Member | null;
  onClose: () => void;
  onSave: (id: string, name: string, bank?: BankAccount) => void;
}

function EditMemberForm({
  member,
  onClose,
  onSave,
}: {
  member: Member;
  onClose: () => void;
  onSave: (id: string, name: string, bank?: BankAccount) => void;
}) {
  const [name, setName] = useState(member.name);
  const [bankCode, setBankCode] = useState(member.bank?.bankCode ?? '');
  const [accountNumber, setAccountNumber] = useState(member.bank?.accountNumber ?? '');
  const [accountName, setAccountName] = useState(member.bank?.accountName ?? '');

  const selectedBank = BANKS.find((b) => b.code === bankCode);
  const trimmedName = name.trim();
  const cleanAccountNumber = accountNumber.replace(/\D/g, '');
  const normalizedAccountName = toUpperNoAccent(accountName);

  const canSave =
    trimmedName.length > 0 &&
    (!bankCode || (cleanAccountNumber.length > 0 && normalizedAccountName.length > 0));

  const handleSave = () => {
    if (!canSave) return;
    const bank: BankAccount | undefined =
      selectedBank && cleanAccountNumber
        ? {
            bankCode: selectedBank.code,
            bankName: selectedBank.name,
            accountNumber: cleanAccountNumber,
            accountName: normalizedAccountName,
          }
        : undefined;
    onSave(member.id, trimmedName, bank);
    onClose();
  };

  const handleClearBank = () => {
    setBankCode('');
    setAccountNumber('');
    setAccountName('');
  };

  return (
    <Screen
      footer={
        <View className="flex-row gap-3">
          <Button
            label={STRINGS.common.cancel}
            variant="secondary"
            onPress={onClose}
            className="flex-1"
          />
          <Button
            label={STRINGS.common.save}
            onPress={handleSave}
            disabled={!canSave}
            className="flex-1"
          />
        </View>
      }
    >
      <View className="px-4 pb-8 pt-4">
        <Text className="mb-4 text-2xl font-bold text-ink dark:text-ink-dark">
          {STRINGS.members.editTitle}
        </Text>

        <Text className="mb-2 text-sm font-medium text-ink-muted dark:text-ink-dark-muted">
          {STRINGS.members.nameLabel}
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder={STRINGS.members.namePlaceholder}
          placeholderTextColor="#94A3B8"
          autoCapitalize="words"
          autoCorrect={false}
          className="mb-6 min-h-[48px] rounded-xl border border-line bg-card px-4 text-base text-ink dark:border-line-dark dark:bg-card-dark dark:text-ink-dark"
        />

        <View className="mb-2 flex-row items-center justify-between">
          <Text className="text-base font-semibold text-ink dark:text-ink-dark">
            {STRINGS.members.bankSectionTitle}
          </Text>
          {bankCode ? (
            <Button
              label={STRINGS.members.clearBank}
              variant="ghost"
              onPress={handleClearBank}
              className="px-2"
            />
          ) : null}
        </View>

        <Text className="mb-2 text-sm font-medium text-ink-muted dark:text-ink-dark-muted">
          {STRINGS.members.bankLabel}
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2 pb-4"
          keyboardShouldPersistTaps="handled"
        >
          {BANKS.map((bank) => (
            <Chip
              key={bank.code}
              label={bank.name}
              selected={bankCode === bank.code}
              onPress={() => setBankCode(bankCode === bank.code ? '' : bank.code)}
            />
          ))}
        </ScrollView>

        {bankCode ? (
          <View className="gap-4">
            <View>
              <Text className="mb-2 text-sm font-medium text-ink-muted dark:text-ink-dark-muted">
                {STRINGS.members.accountNumberLabel}
              </Text>
              <TextInput
                value={accountNumber}
                onChangeText={(text) => setAccountNumber(text.replace(/\D/g, ''))}
                placeholder={STRINGS.members.accountNumberPlaceholder}
                placeholderTextColor="#94A3B8"
                inputMode="numeric"
                className="min-h-[48px] rounded-xl border border-line bg-card px-4 text-base text-ink dark:border-line-dark dark:bg-card-dark dark:text-ink-dark"
              />
            </View>

            <View>
              <Text className="mb-2 text-sm font-medium text-ink-muted dark:text-ink-dark-muted">
                {STRINGS.members.accountNameLabel}
              </Text>
              <TextInput
                value={accountName}
                onChangeText={setAccountName}
                onBlur={() => setAccountName(toUpperNoAccent(accountName))}
                placeholder={STRINGS.members.accountNamePlaceholder}
                placeholderTextColor="#94A3B8"
                autoCapitalize="characters"
                autoCorrect={false}
                className="min-h-[48px] rounded-xl border border-line bg-card px-4 text-base text-ink dark:border-line-dark dark:bg-card-dark dark:text-ink-dark"
              />
            </View>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

export function EditMemberSheet({ member, onClose, onSave }: EditMemberSheetProps) {
  if (!member) {
    return null;
  }

  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <EditMemberForm key={member.id} member={member} onClose={onClose} onSave={onSave} />
    </Modal>
  );
}
