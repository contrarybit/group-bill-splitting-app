export type Money = number; // integer VND, 0..999_999_999
export type Bp = number; // basis points, integer. 10% = 1000

export interface BankAccount {
  bankCode: string; // 'VCB', 'TCB', 'MB'... or 'OTHER'
  bankName: string; // display name: 'Vietcombank'
  accountNumber: string; // string, preserves leading zeros
  accountName: string; // UPPERCASE without diacritics
}

export interface Member {
  id: string;
  name: string;
  isFrequent: boolean; // "hay đi ăn cùng" -> prioritized
  bank?: BankAccount; // optional, can be payer
  lastUsedAt?: number; // epoch ms, for recent sorting
  createdAt: number;
}

export type BillMode = 'equal' | 'itemized';

export interface BillItem {
  id: string;
  name: string;
  unitPrice: Money;
  quantity: number; // integer >= 1
  assigneeIds: string[]; // >= 1 member; split equally among assignees
}

export type DiscountInput =
  { type: 'none' } | { type: 'percent'; bp: Bp } | { type: 'amount'; amount: Money };

export interface BillExtras {
  vatBp: Bp; // 0 if price already includes VAT
  serviceBp: Bp; // service charge
  discount: DiscountInput;
  discountTiming: 'before_tax' | 'after_tax'; // default 'before_tax'
  totalOverride?: Money; // actual receipt total if forced to match
}

export type RoundingUnit = 0 | 1000 | 5000 | 10000; // 0 = no rounding
export type RoundingMode = 'nearest' | 'up' | 'down';

export interface RoundingConfig {
  unit: RoundingUnit; // default 1000
  mode: RoundingMode; // default 'nearest'
}

/** One entry of who paid how much toward the bill total */
export interface Payment {
  memberId: string;
  amount: Money;
  sourceItemId?: string;
}

/** A recommended transfer: fromId sends amount to toId */
export interface Settlement {
  fromId: string;
  toId: string;
  amount: Money;
}

export interface Bill {
  id: string;
  title: string; // default "Ăn uống dd/MM"
  createdAt: number;
  updatedAt: number;
  status: 'draft' | 'completed';
  mode: BillMode;
  participantIds: string[]; // order = tie-break order
  payments: Payment[]; // who paid; Σ amounts should equal total
  equalSubtotal?: Money; // only when mode = 'equal'
  items: BillItem[]; // only when mode = 'itemized'
  extras: BillExtras;
  rounding: RoundingConfig;
  snapshot?: {
    members: Record<string, { name: string }>;
    payerBanks?: Record<string, BankAccount>;
    result: SplitResult;
  };
}

export interface PersonShare {
  memberId: string;
  base: Money; // base item/equal share before extras/discount
  raw: Money; // exact share after allocation (sum(raw) === total)
  extras: number; // raw - base (can be negative with large discount)
  rounded: Money; // after rounding
  paid: Money; // amount this member paid (from payments[])
  net: number; // paid - raw; >0 = creditor, <0 = debtor
}

export interface SplitResult {
  subtotal: Money;
  discountAmount: Money;
  serviceAmount: Money;
  vatAmount: Money;
  total: Money;
  shares: PersonShare[]; // ordered by participantIds
  paidTotal: Money; // Σ payments.amount
  paymentDifference: number; // total - paidTotal; positive = still unpaid
  itemSubtotals: Record<string, Money>;
  settlements: Settlement[]; // recommended transfers, <= n-1
  settlementTotalsByRecipient: Record<string, Money>;
  largestRecipientId: string | null;
  varianceMagnitude: Money;
  varianceByMember: Record<string, number>; // rounding remainder per member after settlements
  /** @deprecated Use settlements instead. Sum of all settlement amounts. */
  collected: Money;
  /** @deprecated Use varianceByMember. Rounding variance on the settlement side. */
  variance: number;
  /** @deprecated Use shares[i].net for payer's net. */
  payerNetCost: Money;
  warnings: SplitWarning[];
}

export type SplitWarning =
  | { code: 'ITEM_NO_ASSIGNEE'; itemId: string }
  | { code: 'TOTAL_OVERRIDE_MISMATCH'; computed: Money; override: Money }
  | { code: 'DISCOUNT_EXCEEDS_SUBTOTAL' }
  | { code: 'ZERO_SUBTOTAL' }
  | { code: 'PAYMENTS_MISMATCH'; total: Money; paidTotal: Money };
