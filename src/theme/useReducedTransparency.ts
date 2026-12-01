import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

export function useReducedTransparency(): boolean {
  const [reducedTransparency, setReducedTransparency] = useState(() => {
    if (Platform.OS === 'ios') return true;
    return (
      Platform.OS === 'web' &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-transparency: reduce)').matches
    );
  });

  useEffect(() => {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

      const query = window.matchMedia('(prefers-reduced-transparency: reduce)');
      const update = (event: MediaQueryListEvent) => setReducedTransparency(event.matches);
      query.addEventListener('change', update);
      return () => query.removeEventListener('change', update);
    }

    if (Platform.OS !== 'ios') return;

    let active = true;
    void AccessibilityInfo.isReduceTransparencyEnabled()
      .then((enabled) => {
        if (active) setReducedTransparency(enabled);
      })
      .catch((error: unknown) => {
        console.error('Unable to read the reduced-transparency setting.', error);
        if (active) setReducedTransparency(true);
      });

    const subscription = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      setReducedTransparency,
    );
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return reducedTransparency;
}
