import { ArrowLeft } from 'lucide-react-native';
import { Pressable, Text, View, useColorScheme } from 'react-native';
import { router } from 'expo-router';
import { STRINGS } from '@/constants/strings';

interface BillStepHeaderProps {
  title: string;
  step: string;
}

export function BillStepHeader({ title, step }: BillStepHeaderProps) {
  const isDark = useColorScheme() === 'dark';

  return (
    <View className="mb-5 flex-row items-center gap-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={STRINGS.bill.back}
        onPress={() => router.back()}
        className="h-12 w-12 items-center justify-center rounded-full border border-line bg-card dark:border-line-dark dark:bg-card-dark"
      >
        <ArrowLeft color={isDark ? '#E2E8F0' : '#0F172A'} size={22} />
      </Pressable>
      <View className="flex-1">
        <Text className="text-xl font-bold text-ink dark:text-ink-dark">{title}</Text>
        <Text className="text-sm text-ink-muted dark:text-ink-dark-muted">{step}</Text>
      </View>
    </View>
  );
}
