import { STRINGS } from '@/constants/strings';
import { newId } from '@/lib/id';
import type { Bill } from '@/types';

export function createSampleBill(participantIds: [string, string, string, string, string]): Bill {
  const [first, second, , fourth] = participantIds;
  const now = Date.now();

  return {
    id: newId(),
    title: STRINGS.bill.sampleTitle,
    createdAt: now,
    updatedAt: now,
    status: 'draft',
    mode: 'itemized',
    participantIds,
    payments: [
      { memberId: first, amount: 160_000 },
      { memberId: second, amount: 140_000 },
      { memberId: fourth, amount: 50_000 },
    ],
    items: [
      {
        id: newId(),
        name: STRINGS.bill.sampleItems[0],
        unitPrice: 140_000,
        quantity: 1,
        assigneeIds: participantIds.slice(0, 4),
      },
      {
        id: newId(),
        name: STRINGS.bill.sampleItems[1],
        unitPrice: 160_000,
        quantity: 1,
        assigneeIds: participantIds.slice(0, 4),
      },
      {
        id: newId(),
        name: STRINGS.bill.sampleItems[2],
        unitPrice: 50_000,
        quantity: 1,
        assigneeIds: [...participantIds],
      },
    ],
    extras: {
      vatBp: 0,
      serviceBp: 0,
      discount: { type: 'none' },
      discountTiming: 'before_tax',
    },
    rounding: { unit: 0, mode: 'nearest' },
  };
}
