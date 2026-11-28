import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { Screen } from '@/components/ui/Screen';
import { STRINGS } from '@/constants/strings';

export default function NotFoundScreen() {
  return (
    <Screen scroll={false}>
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-xl font-bold text-ink dark:text-ink-dark">
          {STRINGS.notFound.title}
        </Text>
        <Link href="/" className="mt-4 min-h-[48px] px-4 py-3">
          <Text className="text-base font-semibold text-primary dark:text-primary-dark">
            {STRINGS.notFound.backHome}
          </Text>
        </Link>
      </View>
    </Screen>
  );
}
