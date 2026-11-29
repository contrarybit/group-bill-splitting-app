import { fireEvent, render } from '@testing-library/react-native';
import { router } from 'expo-router';
import { STRINGS } from '@/constants/strings';
import { useDraftBillStore } from '@/store/draftBill';
import { useMembersStore } from '@/store/members';
import { useSettingsStore } from '@/store/settings';
import NewBillScreen from './new';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
}));

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  },
}));

jest.mock('lucide-react-native', () => ({
  ArrowLeft: () => null,
  Info: () => null,
}));

jest.mock('react-native-safe-area-context', () => {
  const { View: NativeView } = jest.requireActual('react-native') as typeof import('react-native');
  const SafeAreaView = ({ children, ...props }: { children: React.ReactNode }) => (
    <NativeView {...props}>{children}</NativeView>
  );
  SafeAreaView.displayName = 'SafeAreaView';
  return {
    SafeAreaView,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

describe('NewBillScreen example flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useMembersStore.setState({ members: [] });
    useSettingsStore.setState({
      defaultPayerId: undefined,
      rounding: { unit: 1000, mode: 'nearest' },
      defaultVatBp: 0,
      defaultServiceBp: 0,
      defaultAllAssignees: true,
      hasSeenOnboarding: true,
    });
    useDraftBillStore.setState({
      bill: null,
      step: 'new',
      primaryPayerId: undefined,
      paymentMode: 'single',
    });
  });

  it('starts the sample without opening help and uses only fictional member names', async () => {
    const rendered = await render(<NewBillScreen />);

    await fireEvent.press(rendered.getByText(STRINGS.bill.sampleCta));

    const draft = useDraftBillStore.getState().bill;
    expect(draft?.items.map((item) => item.name)).toEqual(STRINGS.bill.sampleItems);
    expect(draft?.participantIds).toHaveLength(5);
    expect(
      useMembersStore
        .getState()
        .members.map((member) => member.name)
        .sort(),
    ).toEqual([...STRINGS.bill.samplePeople].sort());
    expect(useDraftBillStore.getState().paymentMode).toBe('multiple');
    expect(router.replace).toHaveBeenCalledWith('/bill/items');
  });
});
