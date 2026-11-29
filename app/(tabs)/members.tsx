import { Plus, Star, Trash2, Users } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, memo, useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { EditMemberSheet } from '@/components/members/EditMemberSheet';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Snackbar } from '@/components/ui/Snackbar';
import { STRINGS } from '@/constants/strings';
import { useHaptics } from '@/hooks/useHaptics';
import { useUndo } from '@/hooks/useUndo';
import { sortMembers, useMembersStore } from '@/store/members';
import { useTheme } from '@/theme/useTheme';
import type { BankAccount, Member } from '@/types';

interface MemberRowProps {
  member: Member;
  onToggleFrequent: (id: string) => void;
  onEdit: (member: Member) => void;
  onDelete: (id: string) => void;
}

const MemberRow = memo(function MemberRow({
  member,
  onToggleFrequent,
  onEdit,
  onDelete,
}: MemberRowProps) {
  const theme = useTheme();
  const starColor = member.isFrequent ? theme.colors.warning : theme.colors.textMuted;

  return (
    <View className="mb-2 flex-row items-center rounded-2xl border border-line bg-surface-raised px-2 py-1  ">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={STRINGS.members.frequentLabel}
        onPress={() => onToggleFrequent(member.id)}
        className="h-12 w-12 items-center justify-center rounded-xl active:opacity-70"
      >
        <Star
          color={starColor}
          fill={member.isFrequent ? theme.colors.warning : 'transparent'}
          size={20}
        />
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() => onEdit(member)}
        className="min-h-[48px] flex-1 justify-center px-2 py-2 active:opacity-70"
      >
        <Text className="text-base font-semibold text-primary ">{member.name}</Text>
        <Text className="text-sm text-muted ">
          {member.bank
            ? `${member.bank.bankName} • ${member.bank.accountNumber}`
            : STRINGS.members.noBankYet}
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={STRINGS.common.delete}
        onPress={() => onDelete(member.id)}
        className="h-12 w-12 items-center justify-center rounded-xl active:opacity-70"
      >
        <Trash2 color={theme.colors.danger} size={18} />
      </Pressable>
    </View>
  );
});

export default function MembersScreen() {
  const theme = useTheme();
  const members = useMembersStore((s) => s.members);
  const addMember = useMembersStore((s) => s.addMember);
  const updateMember = useMembersStore((s) => s.updateMember);
  const removeMember = useMembersStore((s) => s.removeMember);
  const restoreMember = useMembersStore((s) => s.restoreMember);
  const toggleFrequent = useMembersStore((s) => s.toggleFrequent);

  const haptics = useHaptics();
  const snackbar = useUndo();

  const [quickName, setQuickName] = useState('');
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const sortedMembers = useMemo(() => sortMembers(members), [members]);
  const { memberId } = useLocalSearchParams<{ memberId?: string }>();
  const [closedMemberId, setClosedMemberId] = useState<string>();
  const routeMember =
    memberId && memberId !== closedMemberId
      ? (members.find((member) => member.id === memberId) ?? null)
      : null;

  const handleQuickAdd = useCallback(() => {
    const trimmed = quickName.trim();
    if (!trimmed) {
      snackbar.show(STRINGS.members.emptyNameWarning);
      return;
    }
    const { isDuplicate } = addMember(trimmed);
    haptics.light();
    setQuickName('');
    if (isDuplicate) {
      snackbar.show(STRINGS.members.duplicateWarning);
    }
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, [addMember, haptics, quickName, snackbar]);

  const handleToggleFrequent = useCallback(
    (id: string) => {
      haptics.light();
      toggleFrequent(id);
    },
    [haptics, toggleFrequent],
  );

  const handleDelete = useCallback(
    (id: string) => {
      const removed = removeMember(id);
      if (!removed) return;
      haptics.light();
      snackbar.show(`${STRINGS.members.deletedPrefix} ${removed.name}`, () => {
        restoreMember(removed);
      });
    },
    [haptics, removeMember, restoreMember, snackbar],
  );

  const handleSaveEdit = useCallback(
    (id: string, name: string, bank?: BankAccount) => {
      updateMember(id, { name, bank });
      haptics.success();
    },
    [haptics, updateMember],
  );

  return (
    <Screen
      scroll={false}
      footer={
        <View>
          <Snackbar
            visible={snackbar.visible}
            message={snackbar.message}
            hasUndo={snackbar.hasUndo}
            onUndo={snackbar.triggerUndo}
            onDismiss={snackbar.dismiss}
          />
          <View className="flex-row items-center gap-2">
            <TextInput
              ref={inputRef}
              value={quickName}
              onChangeText={setQuickName}
              onSubmitEditing={handleQuickAdd}
              placeholder={STRINGS.members.quickAddPlaceholder}
              placeholderTextColor={theme.colors.textMuted}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="done"
              blurOnSubmit={false}
              className="min-h-[48px] flex-1 rounded-xl border border-line bg-surface px-4 text-base text-primary   "
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={STRINGS.common.add}
              onPress={handleQuickAdd}
              className="h-12 w-12 items-center justify-center rounded-xl bg-accent active:opacity-80 "
            >
              <Plus color={theme.colors.onAccent} size={22} />
            </Pressable>
          </View>
        </View>
      }
    >
      <ScreenHeader
        title={STRINGS.members.title}
        hint={STRINGS.members.hint}
        helpScreen="members"
        className="px-4 pt-4"
      />

      <FlatList
        data={sortedMembers}
        keyExtractor={(item) => item.id}
        contentContainerClassName="px-4 pb-4 pt-2 flex-grow"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        renderItem={({ item }) => (
          <MemberRow
            member={item}
            onToggleFrequent={handleToggleFrequent}
            onEdit={setEditingMember}
            onDelete={handleDelete}
          />
        )}
        ListEmptyComponent={
          <View className="flex-1 justify-center">
            <EmptyState
              icon={<Users color={theme.colors.textMuted} size={28} />}
              title={STRINGS.members.emptyTitle}
              description={STRINGS.members.emptyDesc}
            />
          </View>
        }
      />

      <EditMemberSheet
        member={editingMember ?? routeMember}
        onClose={() => {
          setEditingMember(null);
          setClosedMemberId(memberId);
          if (memberId && memberId !== closedMemberId) router.back();
        }}
        onSave={handleSaveEdit}
      />
    </Screen>
  );
}
