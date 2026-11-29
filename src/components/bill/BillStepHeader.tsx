import { ArrowLeft } from 'lucide-react-native';
import { Pressable, Text, View, useColorScheme } from 'react-native';
import { router } from 'expo-router';
import { STRINGS } from '@/constants/strings';
import { InfoButton } from '@/components/ui/InfoButton';
import type { HelpScreen } from '@/constants/help';

interface BillStepHeaderProps {
  title: string;
  hint: string;
  currentStep: number;
  totalSteps: number;
  stepName: string;
  helpScreen: HelpScreen;
}

export function BillStepHeader({
  title,
  hint,
  currentStep,
  totalSteps,
  stepName,
  helpScreen,
}: BillStepHeaderProps) {
  const isDark = useColorScheme() === 'dark';

  return (
    <View className="mb-5 flex-row items-start gap-2">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={STRINGS.bill.back}
        onPress={() => router.back()}
        className="min-h-12 flex-row items-center gap-1 rounded-xl border border-line bg-card px-2 dark:border-line-dark dark:bg-card-dark"
      >
        <ArrowLeft color={isDark ? '#E2E8F0' : '#0F172A'} size={22} />
        <Text className="text-sm font-semibold text-ink dark:text-ink-dark">
          {STRINGS.bill.back}
        </Text>
      </Pressable>
      <View className="flex-1">
        <Text className="text-xl font-bold text-ink dark:text-ink-dark">{title}</Text>
        <Text className="mt-1 text-sm leading-5 text-ink-muted dark:text-ink-dark-muted">
          {hint}
        </Text>
        <Text className="mt-1 text-xs font-medium text-primary dark:text-primary-dark">
          {STRINGS.bill.stepProgress(currentStep, totalSteps, stepName)}
        </Text>
      </View>
      <InfoButton screen={helpScreen} />
    </View>
  );
}
