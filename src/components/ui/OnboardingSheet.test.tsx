import { fireEvent, render } from '@testing-library/react-native';
import { OnboardingSheet } from './OnboardingSheet';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('OnboardingSheet', () => {
  it('shows three swipeable cards and completes from the final card', async () => {
    const onComplete = jest.fn();
    const rendered = await render(<OnboardingSheet visible onComplete={onComplete} />);

    expect(rendered.getByText('Chọn đúng người')).toBeTruthy();
    expect(rendered.getByText('Ghi bill theo cách tiện nhất')).toBeTruthy();
    expect(rendered.getByText('Kiểm tra rồi gửi')).toBeTruthy();

    await fireEvent.press(rendered.getByLabelText('Trang 3/3'));
    await fireEvent.press(rendered.getByText('Bắt đầu sử dụng'));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
