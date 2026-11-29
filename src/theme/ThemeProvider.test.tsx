import { render } from '@testing-library/react-native';
import { Text } from 'react-native';
import * as ReactNative from 'react-native';
import { useSettingsStore } from '@/store/settings';
import { DEFAULT_THEME_PREFERENCES } from './themes';
import { ThemeProvider } from './ThemeProvider';
import { useTheme } from './useTheme';

const mockUseColorScheme = jest.spyOn(ReactNative, 'useColorScheme');

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
}));

function ThemeProbe() {
  const theme = useTheme();
  return <Text>{`${theme.colorScheme}:${theme.effectiveStyle}:${theme.accent}`}</Text>;
}

describe('ThemeProvider', () => {
  beforeEach(() => {
    mockUseColorScheme.mockReturnValue('light');
    useSettingsStore.setState({ theme: { ...DEFAULT_THEME_PREFERENCES } });
  });

  it('updates the system theme when the device color scheme changes', async () => {
    const view = await render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );
    expect(view.getByText('light:standard:green')).toBeTruthy();

    mockUseColorScheme.mockReturnValue('dark');
    await view.rerender(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(view.getByText('dark:standard:green')).toBeTruthy();
  });

  it('restores selected settings from the settings store', async () => {
    useSettingsStore.getState().setTheme({
      mode: 'dark',
      style: 'pub',
      accent: 'violet',
      fontScale: 'xlarge',
    });

    const view = await render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(view.getByText('dark:pub:violet')).toBeTruthy();
  });
});
