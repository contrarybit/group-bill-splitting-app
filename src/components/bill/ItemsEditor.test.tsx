import { fireEvent, render, within } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { DEFAULT_ROUNDING } from '@/constants/defaults';
import { STRINGS } from '@/constants/strings';
import { calculateSplit } from '@/lib/split/calculate';
import { formatVnd } from '@/lib/money/format';
import { useDraftBillStore } from '@/store/draftBill';
import { useMembersStore } from '@/store/members';
import { useSettingsStore } from '@/store/settings';
import type { Bill, Member } from '@/types';
import { ItemsEditor } from './ItemsEditor';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
}));

jest.mock('lucide-react-native', () => ({
  Minus: () => null,
  Plus: () => null,
  Info: () => null,
  AlertTriangle: () => null,
  ArrowLeft: () => null,
}));

jest.mock('react-native-safe-area-context', () => {
  const { View: RNView } = jest.requireActual('react-native') as typeof import('react-native');
  return {
    SafeAreaView: ({ children, ...props }: { children: ReactNode }) => (
      <RNView {...props}>{children}</RNView>
    ),
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

const members: Member[] = ['A', 'B', 'C'].map((id) => ({
  id,
  name: id,
  isFrequent: false,
  createdAt: 1,
}));

function makeBill(items: Bill['items'] = []): Bill {
  return {
    id: 'integration-bill',
    title: 'Bill kiểm thử',
    createdAt: 1,
    updatedAt: 1,
    status: 'draft',
    mode: 'itemized',
    participantIds: ['A', 'B', 'C'],
    payments: [{ memberId: 'A', amount: 459_270 }],
    items,
    extras: {
      vatBp: 800,
      serviceBp: 500,
      discount: { type: 'percent', bp: 1000 },
      discountTiming: 'before_tax',
    },
    rounding: { ...DEFAULT_ROUNDING },
  };
}

function seedStores(bill: Bill) {
  useMembersStore.setState({ members });
  useSettingsStore.setState({ defaultAllAssignees: true });
  useDraftBillStore.setState({
    bill,
    step: 'items',
    primaryPayerId: 'A',
    paymentMode: 'single',
    hasHydrated: true,
  });
}

describe('ItemsEditor', () => {
  it('enters and assigns the SPEC 4.6 items and previews calculateSplit output', async () => {
    seedStores(makeBill());
    const rendered = await render(<ItemsEditor />);

    const addButtons = rendered.getAllByText(STRINGS.bill.addItem);
    await fireEvent.press(addButtons[0]!);
    await fireEvent.changeText(rendered.getAllByLabelText(STRINGS.bill.itemName)[0]!, 'Lẩu');
    await fireEvent.changeText(rendered.getAllByLabelText(STRINGS.bill.itemPrice)[0]!, '300000');

    await fireEvent.press(rendered.getAllByText(STRINGS.bill.addItem)[0]!);
    await fireEvent.changeText(rendered.getAllByLabelText(STRINGS.bill.itemName)[1]!, 'Bia');
    await fireEvent.changeText(rendered.getAllByLabelText(STRINGS.bill.itemPrice)[1]!, '120000');

    await fireEvent.press(rendered.getAllByText(STRINGS.bill.addItem)[0]!);
    await fireEvent.changeText(rendered.getAllByLabelText(STRINGS.bill.itemName)[2]!, 'Nước');
    await fireEvent.changeText(rendered.getAllByLabelText(STRINGS.bill.itemPrice)[2]!, '30000');

    const items = useDraftBillStore.getState().bill!.items;
    const bia = within(rendered.getByTestId(`bill-item-${items[1]!.id}`));
    await fireEvent.press(bia.getByLabelText(STRINGS.bill.assigneeAccessibility('A')));
    const nuoc = within(rendered.getByTestId(`bill-item-${items[2]!.id}`));
    await fireEvent.press(nuoc.getByLabelText(STRINGS.bill.assigneeAccessibility('B')));
    await fireEvent.press(nuoc.getByLabelText(STRINGS.bill.assigneeAccessibility('C')));

    const result = calculateSplit(useDraftBillStore.getState().bill!);
    expect(result.subtotal).toBe(450_000);
    expect(result.total).toBe(459_270);
    expect(result.shares.map((share) => share.base)).toEqual([130_000, 160_000, 160_000]);
    expect(result.shares.map((share) => share.raw)).toEqual([132_678, 163_296, 163_296]);
    expect(rendered.getByText(formatVnd(result.total))).toBeTruthy();
  });

  it('undoes item deletion and restores its linked payment', async () => {
    const item = {
      id: 'undo-item',
      name: 'Món thử',
      unitPrice: 10_000,
      quantity: 1,
      assigneeIds: ['A'],
    };
    const bill = makeBill([item]);
    bill.payments = [{ memberId: 'B', amount: 10_000, sourceItemId: item.id }];
    seedStores(bill);
    const rendered = await render(<ItemsEditor />);

    await fireEvent.press(rendered.getByText(STRINGS.bill.removeItem));
    expect(useDraftBillStore.getState().bill?.items).toHaveLength(0);
    expect(useDraftBillStore.getState().bill?.payments).toHaveLength(0);

    await fireEvent.press(rendered.getByText(STRINGS.common.undo));
    expect(useDraftBillStore.getState().bill?.items).toEqual([item]);
    expect(useDraftBillStore.getState().bill?.payments).toEqual([
      { memberId: 'B', amount: 10_000, sourceItemId: item.id },
    ]);
  });
});
