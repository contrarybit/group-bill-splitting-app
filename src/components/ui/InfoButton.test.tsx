import { fireEvent, render } from '@testing-library/react-native';
import { InfoButton } from './InfoButton';

jest.mock('lucide-react-native', () => ({ Info: () => null }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('InfoButton', () => {
  it('opens the screen-specific help sheet with an example and close action', async () => {
    const rendered = await render(<InfoButton screen="extras" />);

    await fireEvent.press(rendered.getByLabelText('Mở hướng dẫn màn hình này'));

    expect(rendered.getByText('Phụ thu và giảm giá')).toBeTruthy();
    expect(rendered.getByText(/Bill 100\.000đ giảm 10%/)).toBeTruthy();
    expect(rendered.getByText('Đóng')).toBeTruthy();
  });
});
