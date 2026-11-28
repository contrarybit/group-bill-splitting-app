import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Bill } from '@/types';
import { DEFAULT_BILL_EXTRAS, DEFAULT_ROUNDING } from '@/constants/defaults';
import {
  migrateDraftState,
  useDraftBillStore,
  validateDraftState,
} from './draftBill';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
}));

function makeBill(): Bill {
  return {
    id: 'draft-1',
    title: 'Bill test',
    createdAt: 1,
    updatedAt: 1,
    status: 'draft',
    mode: 'itemized',
    participantIds: ['A', 'B'],
    payments: [],
    items: [],
    extras: { ...DEFAULT_BILL_EXTRAS },
    rounding: { ...DEFAULT_ROUNDING },
  };
}

describe('useDraftBillStore', () => {
  it('creates and updates an in-progress bill and restores deleted item payments', () => {
    const bill = makeBill();
    useDraftBillStore.setState({
      bill,
      step: 'items',
      primaryPayerId: 'A',
      paymentMode: 'multiple',
    });
    const item = {
      id: 'item-1',
      name: 'Phở',
      unitPrice: 20_000,
      quantity: 1,
      assigneeIds: ['A'],
    };
    const payment = { memberId: 'B', amount: 20_000, sourceItemId: item.id };
    useDraftBillStore.getState().updateItem(item);
    useDraftBillStore.getState().setPayments([payment]);

    const removed = useDraftBillStore.getState().removeItem(item.id);
    expect(removed).toEqual(item);
    expect(useDraftBillStore.getState().bill?.payments).toEqual([]);

    useDraftBillStore.getState().restoreItem(item, 0, [payment]);
    useDraftBillStore.getState().setStep('extras');
    const state = useDraftBillStore.getState();
    expect(state.bill?.items).toEqual([item]);
    expect(state.bill?.payments).toEqual([payment]);
    expect(state.step).toBe('extras');
  });

  it('debounces persisted writes by the configured interval', async () => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    const bill = makeBill();
    useDraftBillStore.setState({ bill: null, step: 'new' });
    useDraftBillStore.getState().replaceDraft(bill);
    useDraftBillStore.getState().setStep('items');
    useDraftBillStore.getState().updateDraft({ title: 'Updated bill' });

    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    jest.advanceTimersByTime(399);
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    await Promise.resolve();
    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);

    jest.clearAllTimers();
    jest.useRealTimers();
  });
});

describe('draft storage validation', () => {
  it('rehydrates the persisted bill and resumes at its saved step', async () => {
    const bill = makeBill();
    jest.mocked(AsyncStorage.getItem).mockResolvedValue(
      JSON.stringify({
        state: {
          bill,
          step: 'payments',
          primaryPayerId: 'A',
          paymentMode: 'multiple',
        },
        version: 1,
      }),
    );

    await useDraftBillStore.persist.rehydrate();

    const state = useDraftBillStore.getState();
    expect(state.bill).toEqual(bill);
    expect(state.step).toBe('payments');
    expect(state.primaryPayerId).toBe('A');
    expect(state.paymentMode).toBe('multiple');
    expect(state.hasHydrated).toBe(true);
  });

  it('restores a valid draft and defaults malformed data safely', () => {
    const bill = makeBill();
    expect(validateDraftState({ bill, step: 'items', primaryPayerId: 'A' })).toEqual({
      bill,
      step: 'items',
      primaryPayerId: 'A',
      paymentMode: 'single',
    });
    expect(migrateDraftState({ bill: { ...bill, rounding: { unit: 500, mode: 'bad' } } }, 0)).toEqual({
      bill: null,
      step: 'new',
      primaryPayerId: undefined,
      paymentMode: 'single',
    });
    expect(validateDraftState('corrupt')).toEqual({
      bill: null,
      step: 'new',
      primaryPayerId: undefined,
      paymentMode: 'single',
    });
  });
});
