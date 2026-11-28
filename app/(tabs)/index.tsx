import { Receipt } from 'lucide-react-native';
import { router } from 'expo-router';
import { Text, View, useColorScheme } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { STRINGS } from '@/constants/strings';
import { useDraftBillStore } from '@/store/draftBill';

export default function HomeScreen() {
  const isDark = useColorScheme() === 'dark';
  const draft = useDraftBillStore((state) => state.bill);
  const draftStep = useDraftBillStore((state) => state.step);
  const clearDraft = useDraftBillStore((state) => state.clearDraft);

  const continueDraft = () => {
    switch (draftStep) {
      case 'equal':
        router.push('/bill/equal');
        break;
      case 'items':
        router.push('/bill/items');
        break;
      case 'extras':
        router.push('/bill/extras');
        break;
      case 'payments':
        router.push('/bill/payments');
        break;
      default:
        router.push('/bill/new');
    }
  };

  return (
    <Screen
      scroll={false}
      contentClassName="px-5"
      footer={
        <View className="gap-2">
          <Button
            label={draft ? STRINGS.home.continueDraft : STRINGS.home.newBillCta}
            onPress={() => (draft ? continueDraft() : router.push('/bill/new'))}
          />
          {draft ? (
            <Button
              label={STRINGS.home.discardDraft}
              variant="secondary"
              onPress={() => {
                clearDraft();
                router.push('/bill/new');
              }}
            />
          ) : null}
        </View>
      }
    >
      <View className="flex-1 items-center justify-center px-6">
        <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950">
          <Receipt color={isDark ? '#34D399' : '#059669'} size={32} />
        </View>
        <Text className="text-3xl font-bold text-ink dark:text-ink-dark">{STRINGS.home.title}</Text>
        <Text className="mt-2 text-center text-base text-ink-muted dark:text-ink-dark-muted">
          {STRINGS.home.subtitle}
        </Text>
        {draft ? (
          <Text className="mt-4 text-center text-base font-medium text-primary dark:text-primary-dark">
            {draft.title}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}
