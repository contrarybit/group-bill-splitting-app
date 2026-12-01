import { ArrowLeft } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { STRINGS } from '@/constants/strings';
import { InfoButton } from '@/components/ui/InfoButton';
import type { HelpScreen } from '@/constants/help';
import { useTheme } from '@/theme/useTheme';
import { GlassSurface } from '@/components/ui/GlassSurface';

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
  const theme = useTheme();

  const content = (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={STRINGS.bill.back}
        onPress={() => router.back()}
        className="min-h-12 flex-row items-center gap-1 rounded-xl border border-line bg-surface-raised px-2  "
      >
        <ArrowLeft color={theme.colors.textPrimary} size={22} />
        <Text className="text-sm font-semibold text-primary ">{STRINGS.bill.back}</Text>
      </Pressable>
      <View className="flex-1">
        <Text className="text-xl font-bold text-primary ">{title}</Text>
        <Text className="mt-1 text-sm leading-5 text-muted ">{hint}</Text>
        <Text className="mt-1 text-xs font-medium text-accent-text ">
          {STRINGS.bill.stepProgress(currentStep, totalSteps, stepName)}
        </Text>
      </View>
      <InfoButton screen={helpScreen} />
    </>
  );
  const headerClassName = 'mb-5 flex-row items-start gap-2';

  return theme.effectiveStyle === 'glass' ? (
    <GlassSurface className={`${headerClassName} rounded-2xl border border-line p-3`}>
      {content}
    </GlassSurface>
  ) : (
    <View className={headerClassName}>{content}</View>
  );
}
