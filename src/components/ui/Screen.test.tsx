import { render } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen } from './Screen';

jest.mock('react-native-safe-area-context', () => {
  const { View: RNView } = jest.requireActual('react-native');
  return {
    SafeAreaView: ({ children, ...props }: { children: ReactNode }) => (
      <RNView {...props}>{children}</RNView>
    ),
    useSafeAreaInsets: jest.fn(),
  };
});

const mockUseSafeAreaInsets = useSafeAreaInsets as jest.MockedFunction<typeof useSafeAreaInsets>;

describe('Screen footer inset', () => {
  it('uses insets.bottom when bottom inset > 12 (e.g. Dynamic Island / gesture bar)', async () => {
    mockUseSafeAreaInsets.mockReturnValue({ top: 59, bottom: 34, left: 0, right: 0 });
    const { getByTestId } = await render(
      <Screen footer={<Text>CTA</Text>}>
        <Text>Body</Text>
      </Screen>,
    );

    const footer = getByTestId('screen-footer');
    expect(StyleSheet.flatten(footer.props.style)).toEqual(
      expect.objectContaining({ paddingBottom: 34 }),
    );
  });

  it('falls back to 12 when insets.bottom is 0 (e.g. iPhone SE / 3-button nav)', async () => {
    mockUseSafeAreaInsets.mockReturnValue({ top: 20, bottom: 0, left: 0, right: 0 });
    const { getByTestId } = await render(
      <Screen footer={<Text>CTA</Text>}>
        <Text>Body</Text>
      </Screen>,
    );

    const footer = getByTestId('screen-footer');
    expect(StyleSheet.flatten(footer.props.style)).toEqual(
      expect.objectContaining({ paddingBottom: 12 }),
    );
  });
});
