import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import { DEFAULT_BILL_EXTRAS, DEFAULT_ROUNDING, DRAFT_DEBOUNCE_MS } from '@/constants/defaults';
import { newId } from '@/lib/id';
import { safeAsyncStorage } from './storage';
import { migrateDraftState, type PersistedDraftData } from './draftValidation';
import type { Bill, BillExtras, BillItem, BillMode, Payment, RoundingConfig } from '@/types';

export { migrateDraftState, validateDraftState } from './draftValidation';

export const DRAFT_STORAGE_KEY = '@chiabill/draft';
export const DRAFT_STORAGE_VERSION = 1;

export type BillStep = 'new' | 'equal' | 'items' | 'extras' | 'payments';
export type PaymentMode = 'single' | 'multiple';

interface DraftBillState extends PersistedDraftData {
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  startDraft: (options: {
    participantIds: string[];
    primaryPayerId?: string;
    mode: BillMode;
    rounding?: RoundingConfig;
    extras?: BillExtras;
  }) => Bill;
  updateDraft: (patch: Partial<Bill>) => void;
  replaceDraft: (bill: Bill) => void;
  setStep: (step: BillStep) => void;
  setPrimaryPayerId: (id: string | undefined) => void;
  setPaymentMode: (mode: PaymentMode) => void;
  setPayments: (payments: Payment[]) => void;
  updateItem: (item: BillItem) => void;
  removeItem: (itemId: string) => BillItem | undefined;
  restoreItem: (item: BillItem, index: number, payments?: Payment[]) => void;
  clearDraft: () => void;
}

let writeTimer: ReturnType<typeof setTimeout> | null = null;
let queuedWrite: { name: string; value: string } | null = null;

const debouncedDraftStorage: StateStorage = {
  getItem: (name) => safeAsyncStorage.getItem(name),
  setItem: async (name, value) => {
    queuedWrite = { name, value };
    if (writeTimer) clearTimeout(writeTimer);
    writeTimer = setTimeout(() => {
      const pending = queuedWrite;
      writeTimer = null;
      queuedWrite = null;
      if (pending) void safeAsyncStorage.setItem(pending.name, pending.value);
    }, DRAFT_DEBOUNCE_MS);
  },
  removeItem: async (name) => {
    if (writeTimer) clearTimeout(writeTimer);
    writeTimer = null;
    queuedWrite = null;
    await safeAsyncStorage.removeItem(name);
  },
};

function defaultTitle(now: Date): string {
  const day = now.getDate().toString().padStart(2, '0');
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  return `Ăn uống ${day}/${month}`;
}

export const useDraftBillStore = create<DraftBillState>()(
  persist(
    (set, get) => ({
      bill: null,
      step: 'new',
      primaryPayerId: undefined,
      paymentMode: 'single',
      hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      startDraft: ({ participantIds, primaryPayerId, mode, rounding, extras }) => {
        const now = new Date();
        const timestamp = now.getTime();
        const bill: Bill = {
          id: newId(),
          title: defaultTitle(now),
          createdAt: timestamp,
          updatedAt: timestamp,
          status: 'draft',
          mode,
          participantIds: [...participantIds],
          payments: [],
          equalSubtotal: mode === 'equal' ? 0 : undefined,
          items: [],
          extras: extras ? { ...extras } : { ...DEFAULT_BILL_EXTRAS },
          rounding: rounding ? { ...rounding } : { ...DEFAULT_ROUNDING },
        };
        set({ bill, step: 'new', primaryPayerId, paymentMode: 'single' });
        return bill;
      },
      updateDraft: (patch) => {
        const bill = get().bill;
        if (!bill) return;
        set({ bill: { ...bill, ...patch, updatedAt: Date.now() } });
      },
      replaceDraft: (bill) => set({ bill: { ...bill, updatedAt: Date.now() } }),
      setStep: (step) => set({ step }),
      setPrimaryPayerId: (primaryPayerId) => set({ primaryPayerId }),
      setPaymentMode: (paymentMode) => set({ paymentMode }),
      setPayments: (payments) => {
        const bill = get().bill;
        if (!bill) return;
        set({ bill: { ...bill, payments, updatedAt: Date.now() } });
      },
      updateItem: (item) => {
        const bill = get().bill;
        if (!bill) return;
        const exists = bill.items.some((current) => current.id === item.id);
        const items = exists
          ? bill.items.map((current) => (current.id === item.id ? item : current))
          : [...bill.items, item];
        set({
          bill: { ...bill, items, updatedAt: Date.now() },
        });
      },
      removeItem: (itemId) => {
        const bill = get().bill;
        const item = bill?.items.find((current) => current.id === itemId);
        if (!bill || !item) return undefined;
        set({
          bill: {
            ...bill,
            items: bill.items.filter((current) => current.id !== itemId),
            payments: bill.payments.filter((payment) => payment.sourceItemId !== itemId),
            updatedAt: Date.now(),
          },
        });
        return item;
      },
      restoreItem: (item, index, payments = []) => {
        const bill = get().bill;
        if (!bill || bill.items.some((current) => current.id === item.id)) return;
        const items = [...bill.items];
        items.splice(Math.min(index, items.length), 0, item);
        set({
          bill: {
            ...bill,
            items,
            payments: [...bill.payments, ...payments],
            updatedAt: Date.now(),
          },
        });
      },
      clearDraft: () =>
        set({ bill: null, step: 'new', primaryPayerId: undefined, paymentMode: 'single' }),
    }),
    {
      name: DRAFT_STORAGE_KEY,
      version: DRAFT_STORAGE_VERSION,
      storage: createJSONStorage(() => debouncedDraftStorage),
      partialize: (state) => ({
        bill: state.bill,
        step: state.step,
        primaryPayerId: state.primaryPayerId,
        paymentMode: state.paymentMode,
      }),
      migrate: migrateDraftState,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
