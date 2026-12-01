import { Tabs } from 'expo-router';
import { History, Home, Settings, Users } from 'lucide-react-native';
import { STRINGS } from '@/constants/strings';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { useTheme } from '@/theme/useTheme';

export default function TabsLayout() {
  const theme = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarBackground: () => (
          <GlassSurface
            variant="heavy"
            nativeID="theme-tab-background"
            className="absolute inset-0 border-t border-line"
            radius={0}
          />
        ),
        tabBarStyle: {
          backgroundColor: 'transparent',
          borderTopColor: theme.colors.borderLine,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: STRINGS.tabs.home,
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="members"
        options={{
          title: STRINGS.tabs.members,
          tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: STRINGS.tabs.history,
          tabBarIcon: ({ color, size }) => <History color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: STRINGS.tabs.settings,
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
