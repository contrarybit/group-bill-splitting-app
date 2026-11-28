import { Stack } from 'expo-router';

export default function BillLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="summary" />
    </Stack>
  );
}
