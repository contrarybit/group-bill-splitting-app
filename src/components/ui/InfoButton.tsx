import { useState } from 'react';
import { Info } from 'lucide-react-native';
import { Keyboard, Pressable, useColorScheme } from 'react-native';
import { HELP_CONTENT, type HelpScreen } from '@/constants/help';
import { STRINGS } from '@/constants/strings';
import { HelpSheet } from './HelpSheet';

interface InfoButtonProps {
  screen: HelpScreen;
}

export function InfoButton({ screen }: InfoButtonProps) {
  const [visible, setVisible] = useState(false);
  const isDark = useColorScheme() === 'dark';

  const openHelp = () => {
    Keyboard.dismiss();
    setVisible(true);
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={STRINGS.help.openAccessibility}
        onPress={openHelp}
        className="h-12 w-12 items-center justify-center rounded-full border border-line bg-card active:opacity-70 dark:border-line-dark dark:bg-card-dark"
      >
        <Info color={isDark ? '#34D399' : '#059669'} size={22} />
      </Pressable>
      <HelpSheet
        visible={visible}
        content={HELP_CONTENT[screen]}
        onClose={() => setVisible(false)}
      />
    </>
  );
}
