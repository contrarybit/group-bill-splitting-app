import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MAX_HISTORY_BILLS } from '@/constants/defaults';
import { validateDraftState } from './draftValidation';
import { createSafeJSONStorage } from './storage';
import type { BankAccount, Bill, SplitResult } from '@/types';

export const HISTORY_STORAGE_KEY = '@chiabill/history';
export const HISTORY_STORAGE_VERSION = 1;

interface PersistedHistoryData {
  bills: CompletedBill[];
}

interface HistoryState extends PersistedHistoryData {
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  addBill: (bill: CompletedBill) => void;
  removeBill: (id: string) => { bill: CompletedBill; index: number } | undefined;
  restoreBill: (bill: CompletedBill, index: number) => void;
}

export type CompletedBill = Omit<Bill, 'status' | 'snapshot'> & {
  status: 'completed';
  snapshot: NonNullable<Bill['snapshot']>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isBankAccount(value: unknown): value is BankAccount {
  return (
    isRecord(value) &&
    typeof value.bankCode === 'string' &&
    typeof value.bankName === 'string' &&
    typeof value.accountNumber === 'string' &&
    typeof value.accountName === 'string'
  );
}

function isSplitResult(value: unknown): value is SplitResult {
  if (!isRecord(value) || !Array.isArray(value.shares) || !Array.isArray(value.settlements)) {
    return false;
  }
  const validNumber = (entry: unknown): entry is number =>
    typeof entry === 'number' && Number.isSafeInteger(entry);
  const validMoney = (entry: unknown): entry is number =>
    validNumber(entry) && entry >= 0 && entry <= 999_999_999;

  if (
    !validMoney(value.subtotal) ||
    !validMoney(value.discountAmount) ||
    !validMoney(value.serviceAmount) ||
    !validMoney(value.vatAmount) ||
    !validMoney(value.total) ||
    !validMoney(value.paidTotal) ||
    !validNumber(value.paymentDifference) ||
    !validMoney(value.collected) ||
    !validNumber(value.variance) ||
    !validMoney(value.payerNetCost) ||
    (value.largestRecipientId !== null && typeof value.largestRecipientId !== 'string') ||
    !validMoney(value.varianceMagnitude) ||
    !isRecord(value.itemSubtotals) ||
    !Object.values(value.itemSubtotals).every(validMoney) ||
    !isRecord(value.settlementTotalsByRecipient) ||
    !Object.values(value.settlementTotalsByRecipient).every(validMoney) ||
    !isRecord(value.varianceByMember) ||
    !Object.values(value.varianceByMember).every(validNumber)
  ) {
    return false;
  }

  const validShare = (share: unknown) =>
    isRecord(share) &&
    typeof share.memberId === 'string' &&
    validMoney(share.base) &&
    validMoney(share.raw) &&
    validNumber(share.extras) &&
    validMoney(share.rounded) &&
    validMoney(share.paid) &&
    validNumber(share.net);
  const validSettlement = (settlement: unknown) =>
    isRecord(settlement) &&
    typeof settlement.fromId === 'string' &&
    typeof settlement.toId === 'string' &&
    validMoney(settlement.amount);
  const validWarning = (warning: unknown): warning is SplitResult['warnings'][number] => {
    if (!isRecord(warning) || typeof warning.code !== 'string') return false;
    switch (warning.code) {
      case 'ITEM_NO_ASSIGNEE':
        return typeof warning.itemId === 'string';
      case 'TOTAL_OVERRIDE_MISMATCH':
        return validMoney(warning.computed) && validMoney(warning.override);
      case 'DISCOUNT_EXCEEDS_SUBTOTAL':
      case 'ZERO_SUBTOTAL':
        return true;
      case 'PAYMENTS_MISMATCH':
        return validMoney(warning.total) && validMoney(warning.paidTotal);
      default:
        return false;
    }
  };

  return (
    value.shares.every(validShare) &&
    value.settlements.every(validSettlement) &&
    Array.isArray(value.warnings) &&
    value.warnings.every(validWarning)
  );
}

function isValidSnapshot(value: unknown): value is NonNullable<Bill['snapshot']> {
  if (!isRecord(value) || !isRecord(value.members) || !isSplitResult(value.result)) return false;
  if (
    !Object.values(value.members).every(
      (member) => isRecord(member) && typeof member.name === 'string',
    )
  ) {
    return false;
  }
  return (
    value.payerBanks === undefined ||
    (isRecord(value.payerBanks) && Object.values(value.payerBanks).every(isBankAccount))
  );
}

function isCompletedBill(value: unknown): value is CompletedBill {
  if (!isRecord(value) || value.status !== 'completed' || !isValidSnapshot(value.snapshot)) {
    return false;
  }
  const validatedDraft = validateDraftState({
    bill: { ...value, status: 'draft' },
  }).bill;
  return validatedDraft !== null;
}

export function validateHistoryState(raw: unknown): PersistedHistoryData {
  if (!isRecord(raw) || !Array.isArray(raw.bills)) return { bills: [] };
  return {
    bills: raw.bills.filter(isCompletedBill).slice(0, MAX_HISTORY_BILLS),
  };
}

export function migrateHistoryState(raw: unknown, _version: number): PersistedHistoryData {
  return validateHistoryState(raw);
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set, get) => ({
      bills: [],
      hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      addBill: (bill) =>
        set((state) => ({
          bills: [bill, ...state.bills.filter((entry) => entry.id !== bill.id)].slice(
            0,
            MAX_HISTORY_BILLS,
          ),
        })),
      removeBill: (id) => {
        const index = get().bills.findIndex((bill) => bill.id === id);
        const bill = get().bills[index];
        if (!bill) return undefined;
        set((state) => ({ bills: state.bills.filter((entry) => entry.id !== id) }));
        return { bill, index };
      },
      restoreBill: (bill, index) =>
        set((state) => {
          if (state.bills.some((entry) => entry.id === bill.id)) return state;
          const bills = [...state.bills];
          bills.splice(Math.min(index, bills.length), 0, bill);
          return { bills: bills.slice(0, MAX_HISTORY_BILLS) };
        }),
    }),
    {
      name: HISTORY_STORAGE_KEY,
      version: HISTORY_STORAGE_VERSION,
      storage: createSafeJSONStorage<PersistedHistoryData>(),
      partialize: (state) => ({ bills: state.bills }),
      migrate: migrateHistoryState,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
