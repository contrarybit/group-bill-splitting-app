import { calculateSplit } from '@/lib/split/calculate';
import { createSampleBill } from './sampleBill';

describe('createSampleBill', () => {
  it('creates a fictional five-person duck, chicken, and wonton bill', () => {
    const bill = createSampleBill(['a', 'b', 'c', 'd', 'e']);
    const result = calculateSplit(bill);

    expect(bill.items.map((item) => item.name)).toEqual(['Vịt quay', 'Gà nướng', 'Hoành thánh']);
    expect(bill.participantIds).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(result.total).toBe(350_000);
    expect(result.shares.map((share) => share.raw)).toEqual([
      85_000, 85_000, 85_000, 85_000, 10_000,
    ]);
    expect(bill.payments).toEqual([
      { memberId: 'a', amount: 160_000 },
      { memberId: 'b', amount: 140_000 },
      { memberId: 'd', amount: 50_000 },
    ]);
  });
});
