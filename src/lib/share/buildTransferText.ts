import { STRINGS } from '@/constants/strings';
import { formatVnd } from '@/lib/money/format';
import type { BankAccount, Money } from '@/types';

export interface TransferTextInput {
  billTitle: string;
  createdAt: number;
  recipientName: string;
  bank?: BankAccount;
  amount: Money;
}

function formatShortDate(timestamp: number): string {
  const date = new Date(timestamp);
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function removeVietnameseAccents(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

export function buildTransferText(input: TransferTextInput): string {
  return [
    STRINGS.share.transferHeader(input.recipientName),
    STRINGS.share.bankLine(input.bank?.bankName ?? STRINGS.share.bankMissing),
    STRINGS.share.accountLine(input.bank?.accountNumber ?? STRINGS.share.bankMissing),
    STRINGS.share.amountLine(formatVnd(input.amount)),
    STRINGS.share.noteLine(
      `${removeVietnameseAccents(input.billTitle)} ${formatShortDate(input.createdAt)}`,
    ),
  ].join('\n');
}
