import { STRINGS } from '@/constants/strings';
import { formatVnd } from '@/lib/money/format';
import type { BankAccount, Bill, SplitResult } from '@/types';
import { buildTransferText } from './buildTransferText';

export interface ShareTextInput {
  bill: Bill;
  result: SplitResult;
  members: Record<string, { name: string }>;
  payerBanks?: Record<string, BankAccount>;
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
}

function roundingLabel(unit: number): string {
  if (unit === 1000) return STRINGS.share.roundingThousand;
  if (unit > 1) return STRINGS.share.roundingUnit(formatVnd(unit));
  return STRINGS.share.rounding;
}

function recipientName(input: ShareTextInput, recipientId: string): string {
  return input.members[recipientId]?.name ?? recipientId;
}

export function buildShareText(input: ShareTextInput): string {
  const { bill, result } = input;
  const recipientId =
    result.largestRecipientId ?? result.settlements[0]?.toId ?? bill.payments[0]?.memberId ?? '';
  const mainRecipientName = recipientName(input, recipientId);
  const transferLines = result.settlements.map((settlement) => {
    const senderName = recipientName(input, settlement.fromId);
    const receiverSuffix =
      settlement.toId === recipientId
        ? ''
        : STRINGS.share.transferTo(recipientName(input, settlement.toId));
    return STRINGS.share.transferShareLine(
      senderName,
      receiverSuffix,
      formatVnd(settlement.amount),
    );
  });
  const bank = input.payerBanks?.[recipientId];
  const bankDetails = bank
    ? STRINGS.share.bankDetails(bank.bankName, bank.accountNumber, bank.accountName)
    : STRINGS.share.bankMissing;
  const roundingSummary =
    result.variance === 0
      ? STRINGS.share.matched
      : result.variance > 0
        ? STRINGS.share.surplusLine(
            roundingLabel(bill.rounding.unit),
            formatVnd(result.collected),
            formatVnd(result.variance),
            mainRecipientName,
          )
        : STRINGS.share.deficitLine(
            roundingLabel(bill.rounding.unit),
            formatVnd(result.collected),
            formatVnd(result.varianceMagnitude),
            mainRecipientName,
          );

  return [
    STRINGS.share.billHeader(bill.title, formatDate(bill.createdAt)),
    STRINGS.share.totalLine(formatVnd(result.total), mainRecipientName),
    STRINGS.share.separator,
    ...transferLines,
    STRINGS.share.separator,
    STRINGS.share.groupBankLine(bankDetails),
    roundingSummary,
  ].join('\n');
}

export function buildGroupTransferText(input: ShareTextInput): string {
  const recipients = Object.entries(input.result.settlementTotalsByRecipient);
  return recipients
    .map(([recipientId, amount]) => {
      const bank = input.payerBanks?.[recipientId];
      return buildTransferText({
        billTitle: input.bill.title,
        createdAt: input.bill.createdAt,
        recipientName: bank?.accountName || recipientName(input, recipientId),
        bank,
        amount,
      });
    })
    .join('\n\n');
}
