import { render } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { SummaryView } from '@/components/bill/SummaryView';
import { SummaryVarianceCard } from '@/components/bill/SummaryVarianceCard';
import { DEFAULT_ROUNDING } from '@/constants/defaults';
import { STRINGS } from '@/constants/strings';
import { calculateSplit } from '@/lib/split/calculate';
import type { Bill } from '@/types';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
}));

jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => undefined) }));
jest.mock('lucide-react-native', () => ({
  AlertTriangle: () => null,
  ArrowLeft: () => null,
  CheckCircle2: () => null,
  ChevronDown: () => null,
  Copy: () => null,
  Info: () => null,
  Share2: () => null,
  TrendingDown: () => null,
  TrendingUp: () => null,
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

const bill: Bill = {
  id: 'spec-4-6-summary',
  title: 'Lẩu Hải Sản',
  createdAt: new Date(2026, 10, 28).getTime(),
  updatedAt: 1,
  status: 'draft',
  mode: 'itemized',
  participantIds: ['A', 'B', 'C'],
  payments: [{ memberId: 'A', amount: 459_270 }],
  items: [
    { id: 'hotpot', name: 'Lẩu', unitPrice: 300_000, quantity: 1, assigneeIds: ['A', 'B', 'C'] },
    { id: 'beer', name: 'Bia', unitPrice: 120_000, quantity: 1, assigneeIds: ['B', 'C'] },
    { id: 'water', name: 'Nước', unitPrice: 30_000, quantity: 1, assigneeIds: ['A'] },
  ],
  extras: {
    vatBp: 800,
    serviceBp: 500,
    discount: { type: 'percent', bp: 1000 },
    discountTiming: 'before_tax',
  },
  rounding: { ...DEFAULT_ROUNDING },
};

describe('SummaryView', () => {
  it('displays the required SPEC 4.6 settlement and payer numbers', async () => {
    const result = calculateSplit(bill);
    const view = await render(
      <SummaryView
        bill={bill}
        result={result}
        members={{ A: { name: 'A' }, B: { name: 'B' }, C: { name: 'C' } }}
        payerBanks={{
          A: {
            bankCode: 'VCB',
            bankName: 'Vietcombank',
            accountNumber: 'TEST-ACCOUNT',
            accountName: 'TEST USER',
          },
        }}
      />,
    );

    expect(view.getByText('B chuyển cho A')).toBeTruthy();
    expect(view.getByText('C chuyển cho A')).toBeTruthy();
    expect(view.getAllByText('163.000đ')).toHaveLength(2);
    expect(view.getByText('Thiếu 592đ (A chịu)')).toBeTruthy();
    expect(view.getByText('133.270đ')).toBeTruthy();
    expect(view.getByText(STRINGS.summary.copyGroupTransfers)).toBeTruthy();
  });

  it('labels surplus and balanced ledger states with explicit text', async () => {
    const surplus = calculateSplit({
      ...bill,
      rounding: { unit: 1000, mode: 'up' },
    });
    const surplusView = await render(<SummaryVarianceCard result={surplus} recipientName="A" />);
    expect(surplusView.getByText('Thu dư +1.408đ (A được lợi)')).toBeTruthy();

    const balanced = calculateSplit({ ...bill, rounding: { unit: 0, mode: 'nearest' } });
    const balancedView = await render(<SummaryVarianceCard result={balanced} recipientName="A" />);
    expect(balancedView.getByText(STRINGS.summary.matched)).toBeTruthy();
  });
});
