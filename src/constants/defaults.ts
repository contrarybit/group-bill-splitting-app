import type { BillExtras, Bp, RoundingConfig } from '@/types';

export const DEFAULT_ROUNDING: RoundingConfig = {
  unit: 1000,
  mode: 'nearest',
};

export const DEFAULT_VAT_BP: Bp = 0;
export const DEFAULT_SERVICE_BP: Bp = 0;

export const DEFAULT_BILL_EXTRAS: BillExtras = {
  vatBp: DEFAULT_VAT_BP,
  serviceBp: DEFAULT_SERVICE_BP,
  discount: { type: 'none' },
  discountTiming: 'before_tax',
};

export const MAX_HISTORY_BILLS = 50;
export const DRAFT_DEBOUNCE_MS = 400;
