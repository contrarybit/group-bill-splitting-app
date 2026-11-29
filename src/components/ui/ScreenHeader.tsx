import { Text, View } from 'react-native';
import type { HelpScreen } from '@/constants/help';
import { InfoButton } from './InfoButton';

interface ScreenHeaderProps {
  title: string;
  hint: string;
  helpScreen: HelpScreen;
  className?: string;
}

export function ScreenHeader({ title, hint, helpScreen, className }: ScreenHeaderProps) {
  return (
    <View className={`mb-5 flex-row items-start gap-3 ${className ?? ''}`}>
      <View className="flex-1">
        <Text className="text-2xl font-bold text-ink dark:text-ink-dark">{title}</Text>
        <Text className="mt-1 text-sm leading-5 text-ink-muted dark:text-ink-dark-muted">
          {hint}
        </Text>
      </View>
      <InfoButton screen={helpScreen} />
    </View>
  );
}
