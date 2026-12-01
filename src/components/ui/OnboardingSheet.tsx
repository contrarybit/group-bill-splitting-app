import { useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import {
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { STRINGS } from '@/constants/strings';
import { Button } from './Button';
import { GlassSurface } from './GlassSurface';

interface OnboardingSheetProps {
  visible: boolean;
  onComplete: () => void;
}

export function OnboardingSheet({ visible, onComplete }: OnboardingSheetProps) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [page, setPage] = useState(0);
  const cards = STRINGS.onboarding.cards;

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setPage(Math.round(event.nativeEvent.contentOffset.x / width));
  };

  const goToPage = (nextPage: number) => {
    setPage(nextPage);
    scrollRef.current?.scrollTo({ x: width * nextPage, animated: true });
  };

  const next = () => {
    if (page === cards.length - 1) {
      onComplete();
      setPage(0);
      return;
    }
    goToPage(page + 1);
  };

  const finish = () => {
    onComplete();
    setPage(0);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={finish}
      statusBarTranslucent
    >
      <View className="flex-1 justify-end bg-overlay">
        <GlassSurface
          variant="heavy"
          style={{ maxHeight: '92%', paddingBottom: Math.max(insets.bottom, 12) }}
          className="rounded-t-3xl border border-line pt-6"
        >
          <Text className="px-5 text-2xl font-bold text-primary ">{STRINGS.onboarding.title}</Text>
          <ScrollView
            ref={scrollRef}
            testID="onboarding-pages"
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleScroll}
          >
            {cards.map((card, index) => (
              <View
                key={card.title}
                accessibilityLabel={`${index + 1}/${cards.length}`}
                style={{ width }}
                className="min-h-56 justify-center px-6 py-8"
              >
                <View className="mb-5 h-2 w-14 rounded-full bg-accent " />
                <Text className="text-xl font-semibold text-primary ">{card.title}</Text>
                <Text className="mt-3 text-base leading-6 text-muted ">{card.body}</Text>
              </View>
            ))}
          </ScrollView>
          <View className="flex-row justify-center gap-2 pb-4">
            {cards.map((card, index) => (
              <Pressable
                key={card.title}
                accessibilityRole="button"
                accessibilityLabel={STRINGS.onboarding.pageLabel(index + 1, cards.length)}
                onPress={() => goToPage(index)}
                className="h-12 w-12 items-center justify-center"
              >
                <View
                  className={`h-2 w-2 rounded-full ${page === index ? 'bg-accent ' : 'bg-line '}`}
                />
              </Pressable>
            ))}
          </View>
          <View className="gap-2 border-t border-line px-5 pt-3 ">
            <Button
              label={
                page === cards.length - 1 ? STRINGS.onboarding.finish : STRINGS.onboarding.next
              }
              onPress={next}
            />
            <Button label={STRINGS.onboarding.skip} variant="secondary" onPress={finish} />
          </View>
        </GlassSurface>
      </View>
    </Modal>
  );
}
