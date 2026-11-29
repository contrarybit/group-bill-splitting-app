import { router, useLocalSearchParams } from 'expo-router';
import { History } from 'lucide-react-native';
import { useColorScheme } from 'react-native';
import { SummaryView } from '@/components/bill/SummaryView';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { STRINGS } from '@/constants/strings';
import { useHistoryStore } from '@/store/history';

export default function HistoryBillScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bill = useHistoryStore((state) => state.bills.find((entry) => entry.id === id));
  const isDark = useColorScheme() === 'dark';

  if (!bill?.snapshot) {
    return (
      <Screen contentClassName="flex-1 justify-center px-4">
        <EmptyState
          icon={<History color={isDark ? '#94A3B8' : '#64748B'} size={28} />}
          title={STRINGS.history.missingTitle}
          description={STRINGS.history.missingDesc}
          actionLabel={STRINGS.common.close}
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  return (
    <SummaryView
      bill={bill}
      result={bill.snapshot.result}
      members={bill.snapshot.members}
      payerBanks={bill.snapshot.payerBanks}
      helpScreen="history"
      headerHint={STRINGS.history.detailHint}
    />
  );
}
