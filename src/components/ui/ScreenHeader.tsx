import { Text, View } from 'react-native';
import type { HelpScreen } from '@/constants/help';
import { useTheme } from '@/theme/useTheme';
import { InfoButton } from './InfoButton';
import { GlassSurface } from './GlassSurface';

interface ScreenHeaderProps {
  title: string;
  hint: string;
  helpScreen: HelpScreen;
  className?: string;
}

export function ScreenHeader({ title, hint, helpScreen, className }: ScreenHeaderProps) {
  const content = (
    <>
      <View className="flex-1">
        <Text className="text-2xl font-bold text-primary ">{title}</Text>
        <Text className="mt-1 text-sm leading-5 text-muted ">{hint}</Text>
      </View>
      <InfoButton screen={helpScreen} />
    </>
  );
  const theme = useTheme();
  const headerClassName = `mb-5 flex-row items-start gap-3 ${className ?? ''}`;

  return theme.effectiveStyle === 'glass' ? (
    <GlassSurface className={`${headerClassName} rounded-2xl border border-line p-3`}>
      {content}
    </GlassSurface>
  ) : (
    <View className={headerClassName}>{content}</View>
  );
}
