import '../global.css';

import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { OnboardingSheet } from '@/components/ui/OnboardingSheet';
import { Snackbar } from '@/components/ui/Snackbar';
import { STRINGS } from '@/constants/strings';
import { useUndo } from '@/hooks/useUndo';
import { useDraftBillStore } from '@/store/draftBill';
import { useHistoryStore } from '@/store/history';
import { useMembersStore } from '@/store/members';
import { useSettingsStore } from '@/store/settings';
import { setStorageErrorListener } from '@/store/storage';
import { ThemeProvider } from '@/theme/ThemeProvider';
import { useTheme } from '@/theme/useTheme';

void SplashScreen.preventAutoHideAsync();

function StorageErrorNotice() {
  const insets = useSafeAreaInsets();
  const { visible, message, show, dismiss } = useUndo();

  useEffect(() => {
    setStorageErrorListener(() => show(STRINGS.common.storageError));
    return () => setStorageErrorListener(null);
  }, [show]);

  return (
    <View
      pointerEvents="box-none"
      style={{ bottom: Math.max(insets.bottom, 12) }}
      className="absolute left-0 right-0"
    >
      <Snackbar visible={visible} message={message} onDismiss={dismiss} />
    </View>
  );
}

function RootContent({
  showOnboarding,
  setHasSeenOnboarding,
}: {
  showOnboarding: boolean;
  setHasSeenOnboarding: (seen: boolean) => void;
}) {
  const theme = useTheme();

  return (
    <>
      <StatusBar style={theme.colorScheme === 'dark' ? 'light' : 'dark'} />
      <View className="flex-1 bg-app">
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="bill" />
        </Stack>
        <StorageErrorNotice />
        <OnboardingSheet
          visible={showOnboarding}
          onComplete={() => {
            setHasSeenOnboarding(true);
          }}
        />
      </View>
    </>
  );
}

export default function RootLayout() {
  const membersHydrated = useMembersStore((s) => s.hasHydrated);
  const settingsHydrated = useSettingsStore((s) => s.hasHydrated);
  const draftHydrated = useDraftBillStore((s) => s.hasHydrated);
  const historyHydrated = useHistoryStore((s) => s.hasHydrated);
  const hasSeenOnboarding = useSettingsStore((s) => s.hasSeenOnboarding);
  const setHasSeenOnboarding = useSettingsStore((s) => s.setHasSeenOnboarding);
  const isReady = membersHydrated && settingsHydrated && draftHydrated && historyHydrated;
  const showOnboarding = isReady && !hasSeenOnboarding;

  useEffect(() => {
    if (isReady) {
      void SplashScreen.hideAsync();
    }
  }, [isReady]);

  if (!isReady) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <RootContent showOnboarding={showOnboarding} setHasSeenOnboarding={setHasSeenOnboarding} />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
