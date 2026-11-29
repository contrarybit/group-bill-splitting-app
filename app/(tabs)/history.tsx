import { router } from 'expo-router';
import { History, Trash2 } from 'lucide-react-native';
import { FlatList, Pressable, Text, View } from 'react-native';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Snackbar } from '@/components/ui/Snackbar';
import { STRINGS } from '@/constants/strings';
import { formatVnd } from '@/lib/money/format';
import { useHaptics } from '@/hooks/useHaptics';
import { useUndo } from '@/hooks/useUndo';
import { useHistoryStore } from '@/store/history';
import { useTheme } from '@/theme/useTheme';
import type { Bill } from '@/types';

function formatSavedDate(timestamp: number): string {
  const date = new Date(timestamp);
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
}

export default function HistoryScreen() {
  const theme = useTheme();
  const bills = useHistoryStore((state) => state.bills);
  const removeBill = useHistoryStore((state) => state.removeBill);
  const restoreBill = useHistoryStore((state) => state.restoreBill);
  const snackbar = useUndo();
  const haptics = useHaptics();

  const deleteBill = (bill: Bill) => {
    const removed = removeBill(bill.id);
    if (!removed) return;
    snackbar.show(STRINGS.history.deletedBill, () => {
      restoreBill(removed.bill, removed.index);
    });
    haptics.light();
  };

  return (
    <Screen
      scroll={false}
      contentClassName="flex-1"
      footer={
        <Snackbar
          visible={snackbar.visible}
          message={snackbar.message}
          hasUndo={snackbar.hasUndo}
          onUndo={snackbar.triggerUndo}
          onDismiss={snackbar.dismiss}
        />
      }
    >
      <ScreenHeader
        title={STRINGS.history.title}
        hint={STRINGS.history.hint}
        helpScreen="history"
        className="px-4 pt-4"
      />
      <FlatList
        data={bills}
        keyExtractor={(bill) => bill.id}
        contentContainerClassName="flex-grow px-4 pb-4"
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View className="flex-1 justify-center">
            <EmptyState
              icon={<History color={theme.colors.textMuted} size={28} />}
              title={STRINGS.history.emptyTitle}
              description={STRINGS.history.emptyDesc}
              actionLabel={STRINGS.home.newBillCta}
              onAction={() => router.push('/bill/new')}
            />
          </View>
        }
        renderItem={({ item }) => (
          <View className="mb-3 flex-row items-center rounded-2xl border border-line bg-surface-raised p-3  ">
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/history/[id]', params: { id: item.id } })}
              className="min-h-[64px] flex-1 justify-center pr-2 active:opacity-70"
            >
              <Text numberOfLines={1} className="text-lg font-semibold text-primary ">
                {item.title}
              </Text>
              <Text className="text-sm text-muted ">
                {STRINGS.history.savedAt(formatSavedDate(item.updatedAt))}
              </Text>
              <Text className="text-xl font-bold tabular-nums text-primary ">
                {formatVnd(item.snapshot.result.total)}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={STRINGS.history.deleteBill}
              onPress={() => deleteBill(item)}
              className="h-12 w-12 items-center justify-center rounded-xl active:opacity-70"
            >
              <Trash2 color={theme.colors.danger} size={20} />
            </Pressable>
          </View>
        )}
      />
    </Screen>
  );
}
