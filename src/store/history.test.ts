import { DEFAULT_BILL_EXTRAS, DEFAULT_ROUNDING, MAX_HISTORY_BILLS } from '@/constants/defaults';
import {
  migrateHistoryState,
  useHistoryStore,
  validateHistoryState,
  type CompletedBill,
} from './history';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
}));

function makeCompletedBill(id: string): CompletedBill {
  return {
    id,
    title: `Bill ${id}`,
    createdAt: Number(id.replace(/\D/g, '')) || 1,
    updatedAt: 1,
    status: 'completed',
    mode: 'equal',
    participantIds: ['A'],
    payments: [{ memberId: 'A', amount: 100 }],
    equalSubtotal: 100,
    items: [],
    extras: { ...DEFAULT_BILL_EXTRAS },
    rounding: { ...DEFAULT_ROUNDING },
    snapshot: {
      members: { A: { name: 'An' } },
      payerBanks: {},
      result: {
        subtotal: 100,
        discountAmount: 0,
        serviceAmount: 0,
        vatAmount: 0,
        total: 100,
        shares: [
          {
            memberId: 'A',
            base: 100,
            raw: 100,
            extras: 0,
            rounded: 100,
            paid: 100,
            net: 0,
          },
        ],
        paidTotal: 100,
        paymentDifference: 0,
        itemSubtotals: {},
        settlements: [],
        settlementTotalsByRecipient: {},
        largestRecipientId: null,
        varianceByMember: { A: 0 },
        collected: 0,
        variance: 0,
        varianceMagnitude: 0,
        payerNetCost: 100,
        warnings: [],
      },
    },
  };
}

describe('useHistoryStore', () => {
  beforeEach(() => {
    useHistoryStore.setState({ bills: [], hasHydrated: true });
  });

  it('stores the newest snapshots first and caps history at 50 bills', () => {
    for (let index = 0; index < MAX_HISTORY_BILLS + 2; index++) {
      useHistoryStore.getState().addBill(makeCompletedBill(String(index)));
    }

    const bills = useHistoryStore.getState().bills;
    expect(bills).toHaveLength(MAX_HISTORY_BILLS);
    expect(bills[0]?.id).toBe('51');
    expect(bills.at(-1)?.id).toBe('2');
    expect(bills[0]?.snapshot?.members.A?.name).toBe('An');
  });

  it('removes a snapshot and restores it at its original position', () => {
    const first = makeCompletedBill('1');
    const second = makeCompletedBill('2');
    useHistoryStore.setState({ bills: [first, second] });

    const removed = useHistoryStore.getState().removeBill('1');
    expect(useHistoryStore.getState().bills.map((bill) => bill.id)).toEqual(['2']);
    if (removed) useHistoryStore.getState().restoreBill(removed.bill, removed.index);
    expect(useHistoryStore.getState().bills.map((bill) => bill.id)).toEqual(['1', '2']);
  });

  it('validates completed snapshots and drops malformed data during migration', () => {
    const bill = makeCompletedBill('1');
    expect(validateHistoryState({ bills: [bill, { id: 'broken', status: 'completed' }] })).toEqual({
      bills: [bill],
    });
    expect(migrateHistoryState('corrupt', 0)).toEqual({ bills: [] });
  });
});
