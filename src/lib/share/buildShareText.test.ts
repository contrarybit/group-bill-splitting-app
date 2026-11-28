import { buildShareText } from './buildShareText';
import { buildTransferText } from './buildTransferText';
import { calculateSplit } from '@/lib/split/calculate';
import type { Bill } from '@/types';

const bill: Bill = {
  id: 'spec-4-6',
  title: 'Lẩu Hải Sản',
  createdAt: new Date(2026, 10, 28, 12).getTime(),
  updatedAt: new Date(2026, 10, 28, 12).getTime(),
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
  rounding: { unit: 1000, mode: 'nearest' },
};

const bank = {
  bankCode: 'VCB',
  bankName: 'Vietcombank',
  accountNumber: '0123456789',
  accountName: 'NGUYEN VAN A',
};

describe('SPEC 5.7 text templates', () => {
  const result = calculateSplit(bill);
  const members = { A: { name: 'A' }, B: { name: 'B' }, C: { name: 'C' } };

  it('builds the exact individual transfer template', () => {
    expect(
      buildTransferText({
        billTitle: bill.title,
        createdAt: bill.createdAt,
        recipientName: 'NGUYEN VAN A',
        bank,
        amount: 163_000,
      }),
    ).toMatchSnapshot();
  });

  it('builds the exact group share template and SPEC 4.6 settlement values', () => {
    expect(
      buildShareText({
        bill,
        result,
        members,
        payerBanks: { A: bank },
      }),
    ).toMatchSnapshot();
    expect(result.settlementTotalsByRecipient.A).toBe(326_000);
    expect(result.largestRecipientId).toBe('A');
    expect(result.payerNetCost).toBe(133_270);
  });
});
