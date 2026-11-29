import { Receipt } from 'lucide-react-native';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { STRINGS } from '@/constants/strings';
import { useDraftBillStore } from '@/store/draftBill';
import { useTheme } from '@/theme/useTheme';

export default function HomeScreen() {
  const theme = useTheme();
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
        <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl bg-accent-subtle ">
          <Receipt color={theme.colors.accent} size={32} />
        </View>
        <Text className="text-3xl font-bold text-primary ">{STRINGS.home.title}</Text>
        <Text className="mt-2 text-center text-base text-muted ">{STRINGS.home.subtitle}</Text>
        {draft ? (
          <Text className="mt-4 text-center text-base font-medium text-accent-text ">
            {draft.title}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}
