import { MAX_MONEY } from '@/lib/money/math';
import type {
  Bill,
  BillExtras,
  BillItem,
  Money,
  Payment,
  RoundingConfig,
} from '@/types';
import type { BillStep, PaymentMode } from './draftBill';

export interface PersistedDraftData {
  bill: Bill | null;
  step: BillStep;
  primaryPayerId?: string;
  paymentMode: PaymentMode;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isMoney(value: unknown): value is Money {
  return (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= MAX_MONEY
  );
}

function isBillItem(value: unknown): value is BillItem {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    isMoney(value.unitPrice) &&
    typeof value.quantity === 'number' &&
    Number.isSafeInteger(value.quantity) &&
    value.quantity >= 1 &&
    Array.isArray(value.assigneeIds) &&
    value.assigneeIds.every((id) => typeof id === 'string')
  );
}

function isPayment(value: unknown): value is Payment {
  return (
    isRecord(value) &&
    typeof value.memberId === 'string' &&
    isMoney(value.amount) &&
    (value.sourceItemId === undefined || typeof value.sourceItemId === 'string')
  );
}

function isValidExtras(value: unknown): value is BillExtras {
  if (!isRecord(value) || !isRecord(value.discount)) return false;
  const discount = value.discount;
  const validDiscount =
    discount.type === 'none' ||
    (discount.type === 'percent' &&
      typeof discount.bp === 'number' &&
      Number.isSafeInteger(discount.bp) &&
      discount.bp >= 0 &&
      discount.bp <= 10_000) ||
    (discount.type === 'amount' && isMoney(discount.amount));
  return (
    typeof value.vatBp === 'number' &&
    Number.isSafeInteger(value.vatBp) &&
    value.vatBp >= 0 &&
    value.vatBp <= 10_000 &&
    typeof value.serviceBp === 'number' &&
    Number.isSafeInteger(value.serviceBp) &&
    value.serviceBp >= 0 &&
    value.serviceBp <= 10_000 &&
    validDiscount &&
    (value.discountTiming === 'before_tax' || value.discountTiming === 'after_tax') &&
    (value.totalOverride === undefined || isMoney(value.totalOverride))
  );
}

function isValidRounding(value: unknown): value is RoundingConfig {
  if (!isRecord(value)) return false;
  return (
    (value.unit === 0 || value.unit === 1000 || value.unit === 5000 || value.unit === 10000) &&
    (value.mode === 'nearest' || value.mode === 'up' || value.mode === 'down')
  );
}

function isBill(value: unknown): value is Bill {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.createdAt === 'number' &&
    Number.isFinite(value.createdAt) &&
    typeof value.updatedAt === 'number' &&
    Number.isFinite(value.updatedAt) &&
    value.status === 'draft' &&
    (value.mode === 'equal' || value.mode === 'itemized') &&
    Array.isArray(value.participantIds) &&
    value.participantIds.every((id) => typeof id === 'string') &&
    Array.isArray(value.payments) &&
    value.payments.every(isPayment) &&
    Array.isArray(value.items) &&
    value.items.every(isBillItem) &&
    isValidExtras(value.extras) &&
    isValidRounding(value.rounding) &&
    (value.equalSubtotal === undefined || isMoney(value.equalSubtotal))
  );
}

const VALID_STEPS = new Set<BillStep>(['new', 'equal', 'items', 'extras', 'payments']);

export function validateDraftState(raw: unknown): PersistedDraftData {
  const fallback: PersistedDraftData = {
    bill: null,
    step: 'new',
    primaryPayerId: undefined,
    paymentMode: 'single',
  };
  if (!isRecord(raw)) return fallback;

  const step =
    typeof raw.step === 'string' && VALID_STEPS.has(raw.step as BillStep)
      ? (raw.step as BillStep)
      : 'new';
  return {
    bill:
      raw.bill === null || raw.bill === undefined
        ? null
        : isBill(raw.bill)
          ? raw.bill
          : null,
    step,
    primaryPayerId:
      typeof raw.primaryPayerId === 'string' ? raw.primaryPayerId : undefined,
    paymentMode: raw.paymentMode === 'multiple' ? 'multiple' : 'single',
  };
}

export function migrateDraftState(raw: unknown, _version: number): PersistedDraftData {
  return validateDraftState(raw);
}
