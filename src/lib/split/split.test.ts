import { MAX_MONEY } from '@/lib/money/math';
import type { Bill, BillMode, Money, Payment, RoundingMode, RoundingUnit } from '@/types';
import { allocate } from './allocate';
import { calculateSplit } from './calculate';
import { roundMoney } from './rounding';
import { settle } from './settle';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function payments(memberId: string, amount: Money): Payment[] {
  return [{ memberId, amount }];
}

function makeSpec46Bill(mode: RoundingMode): Bill {
  return {
    id: 'spec-4-6',
    title: 'Lẩu Hải Sản',
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
    status: 'draft',
    mode: 'itemized',
    participantIds: ['A', 'B', 'C'],
    payments: payments('A', 459_270),
    items: [
      { id: 'i1', name: 'Lẩu', unitPrice: 300_000, quantity: 1, assigneeIds: ['A', 'B', 'C'] },
      { id: 'i2', name: 'Bia', unitPrice: 120_000, quantity: 1, assigneeIds: ['B', 'C'] },
      { id: 'i3', name: 'Nước', unitPrice: 30_000, quantity: 1, assigneeIds: ['A'] },
    ],
    extras: {
      vatBp: 800,
      serviceBp: 500,
      discount: { type: 'percent', bp: 1000 },
      discountTiming: 'before_tax',
    },
    rounding: { unit: 1000, mode },
  };
}

// Mulberry32 deterministic PRNG
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// SPEC 4.6 verification
// ---------------------------------------------------------------------------

describe('SPEC 4.6 verification example', () => {
  it('matches exact numbers for nearest rounding', () => {
    const res = calculateSplit(makeSpec46Bill('nearest'));

    expect(res.subtotal).toBe(450_000);
    expect(res.discountAmount).toBe(45_000);
    expect(res.serviceAmount).toBe(20_250);
    expect(res.vatAmount).toBe(34_020);
    expect(res.total).toBe(459_270);

    const [a, b, c] = res.shares;
    expect(a?.base).toBe(130_000);
    expect(b?.base).toBe(160_000);
    expect(c?.base).toBe(160_000);

    expect(a?.raw).toBe(132_678);
    expect(b?.raw).toBe(163_296);
    expect(c?.raw).toBe(163_296);

    expect(b?.rounded).toBe(163_000);
    expect(c?.rounded).toBe(163_000);

    // Ledger: B and C are debtors, A is creditor
    expect(b?.net).toBe(-163_296); // 0 paid - 163296 raw
    expect(c?.net).toBe(-163_296);
    expect(a?.net).toBe(459_270 - 132_678); // paid=total, raw=132678

    // Settlements: B→A and C→A
    expect(res.settlements).toHaveLength(2);
    const bToA = res.settlements.find((s) => s.fromId === 'B' && s.toId === 'A');
    const cToA = res.settlements.find((s) => s.fromId === 'C' && s.toId === 'A');
    expect(bToA?.amount).toBe(163_000);
    expect(cToA?.amount).toBe(163_000);

    expect(res.collected).toBe(326_000);
    expect(res.variance).toBe(-592);
    expect(res.varianceMagnitude).toBe(592);
    expect(res.settlementTotalsByRecipient).toEqual({ A: 326_000 });
    expect(res.largestRecipientId).toBe('A');
    expect(res.payerNetCost).toBe(133_270);
    expect(res.warnings).toEqual([]);
  });

  it('matches exact numbers for up rounding', () => {
    const res = calculateSplit(makeSpec46Bill('up'));

    expect(res.shares[1]?.rounded).toBe(164_000);
    expect(res.shares[2]?.rounded).toBe(164_000);

    const bToA = res.settlements.find((s) => s.fromId === 'B' && s.toId === 'A');
    const cToA = res.settlements.find((s) => s.fromId === 'C' && s.toId === 'A');
    expect(bToA?.amount).toBe(164_000);
    expect(cToA?.amount).toBe(164_000);

    expect(res.collected).toBe(328_000);
    expect(res.variance).toBe(1_408);
    expect(res.payerNetCost).toBe(131_270);
  });
});

// ---------------------------------------------------------------------------
// SPEC 4.7 edge cases
// ---------------------------------------------------------------------------

describe('SPEC 4.7 edge cases', () => {
  it('handles 1 participant (sole payer)', () => {
    const bill: Bill = {
      ...makeSpec46Bill('nearest'),
      participantIds: ['A'],
      payments: payments('A', 55_000),
      items: [{ id: 'i1', name: 'Phở', unitPrice: 55_000, quantity: 1, assigneeIds: ['A'] }],
      extras: { vatBp: 0, serviceBp: 0, discount: { type: 'none' }, discountTiming: 'before_tax' },
    };
    const res = calculateSplit(bill);
    expect(res.total).toBe(55_000);
    expect(res.shares[0]?.raw).toBe(55_000);
    expect(res.shares[0]?.net).toBe(0); // paid 55k, raw 55k
    expect(res.settlements).toHaveLength(0);
    expect(res.collected).toBe(0);
    expect(res.variance).toBe(0);
    expect(res.payerNetCost).toBe(55_000);
  });

  it('handles payer not in participantIds', () => {
    const bill: Bill = {
      ...makeSpec46Bill('nearest'),
      participantIds: ['B', 'C'],
      payments: payments('A', 200_500),
      mode: 'equal',
      equalSubtotal: 200_500,
      items: [],
      extras: { vatBp: 0, serviceBp: 0, discount: { type: 'none' }, discountTiming: 'before_tax' },
      rounding: { unit: 1000, mode: 'nearest' },
    };
    const res = calculateSplit(bill);
    // All participants are debtors (net < 0), A is external creditor
    expect(res.shares.filter((s) => s.memberId !== 'A').every((s) => s.net < 0)).toBe(true);
    expect(res.shares.find((s) => s.memberId === 'A')).toEqual({
      memberId: 'A',
      base: 0,
      raw: 0,
      extras: 0,
      paid: 200_500,
      net: 200_500,
      rounded: 0,
    });
    expect(res.shares.reduce((acc, s) => acc + s.raw, 0)).toBe(200_500);
    expect(res.collected).toBe(200_000);
    expect(res.variance).toBe(-500);
    expect(res.payerNetCost).toBe(500);
  });

  it('handles S = 0 and emits ZERO_SUBTOTAL', () => {
    const bill: Bill = {
      ...makeSpec46Bill('nearest'),
      payments: payments('A', 0),
      mode: 'equal',
      equalSubtotal: 0,
      items: [],
    };
    const res = calculateSplit(bill);
    expect(res.subtotal).toBe(0);
    expect(res.total).toBe(0);
    expect(res.warnings).toContainEqual({ code: 'ZERO_SUBTOTAL' });
    expect(res.shares.every((s) => s.raw === 0 && s.net === 0)).toBe(true);
  });

  it('handles discount >= S and emits DISCOUNT_EXCEEDS_SUBTOTAL', () => {
    const bill: Bill = {
      ...makeSpec46Bill('nearest'),
      payments: payments('A', 0),
      mode: 'equal',
      equalSubtotal: 100_000,
      items: [],
      extras: {
        vatBp: 1000,
        serviceBp: 500,
        discount: { type: 'amount', amount: 250_000 },
        discountTiming: 'after_tax',
      },
    };
    const res = calculateSplit(bill);
    expect(res.discountAmount).toBe(100_000);
    expect(res.warnings).toContainEqual({ code: 'DISCOUNT_EXCEEDS_SUBTOTAL' });
    expect(res.shares.every((s) => s.raw >= 0)).toBe(true);
    expect(res.shares.reduce((acc, s) => acc + s.raw, 0)).toBe(res.total);
  });

  it('splits 1đ item between 2 people deterministically', () => {
    const bill: Bill = {
      ...makeSpec46Bill('nearest'),
      participantIds: ['A', 'B'],
      payments: payments('A', 1),
      items: [{ id: 'i1', name: 'Kẹo', unitPrice: 1, quantity: 1, assigneeIds: ['A', 'B'] }],
      extras: { vatBp: 0, serviceBp: 0, discount: { type: 'none' }, discountTiming: 'before_tax' },
      rounding: { unit: 0, mode: 'nearest' },
    };
    const res = calculateSplit(bill);
    expect(res.shares[0]?.base).toBe(1);
    expect(res.shares[1]?.base).toBe(0);
    expect(res.shares[0]?.raw).toBe(1);
    expect(res.shares[1]?.raw).toBe(0);
  });

  it('handles MAX_MONEY (999.999.999) without overflow', () => {
    const bill: Bill = {
      ...makeSpec46Bill('nearest'),
      payments: payments('A', MAX_MONEY),
      mode: 'equal',
      equalSubtotal: MAX_MONEY,
      items: [],
      extras: { vatBp: 0, serviceBp: 0, discount: { type: 'none' }, discountTiming: 'before_tax' },
      rounding: { unit: 1000, mode: 'nearest' },
    };
    const res = calculateSplit(bill);
    expect(res.total).toBe(MAX_MONEY);
    expect(res.shares.reduce((acc, s) => acc + s.raw, 0)).toBe(MAX_MONEY);
  });

  it('emits ITEM_NO_ASSIGNEE and TOTAL_OVERRIDE_MISMATCH warnings', () => {
    const bill: Bill = {
      ...makeSpec46Bill('nearest'),
      payments: payments('A', 105_000),
      items: [
        { id: 'empty', name: 'Không người', unitPrice: 50_000, quantity: 1, assigneeIds: [] },
        { id: 'ok', name: 'Nước', unitPrice: 100_000, quantity: 1, assigneeIds: ['A', 'B'] },
      ],
      extras: {
        vatBp: 0,
        serviceBp: 0,
        discount: { type: 'none' },
        discountTiming: 'before_tax',
        totalOverride: 105_000,
      },
    };
    const res = calculateSplit(bill);
    expect(res.subtotal).toBe(100_000);
    expect(res.total).toBe(105_000);
    expect(res.warnings).toContainEqual({ code: 'ITEM_NO_ASSIGNEE', itemId: 'empty' });
    expect(res.warnings).toContainEqual({
      code: 'TOTAL_OVERRIDE_MISMATCH',
      computed: 100_000,
      override: 105_000,
    });
  });

  it('emits PAYMENTS_MISMATCH when paidTotal != total', () => {
    const bill: Bill = {
      ...makeSpec46Bill('nearest'),
      payments: [{ memberId: 'A', amount: 300_000 }], // actual total = 459_270
    };
    const res = calculateSplit(bill);
    expect(res.warnings).toContainEqual({
      code: 'PAYMENTS_MISMATCH',
      total: 459_270,
      paidTotal: 300_000,
    });
  });

  it('emits PAYMENTS_MISMATCH when total is zero but a payment was made', () => {
    const bill: Bill = {
      ...makeSpec46Bill('nearest'),
      payments: [{ memberId: 'A', amount: 1 }],
      extras: {
        ...makeSpec46Bill('nearest').extras,
        totalOverride: 0,
      },
    };
    const res = calculateSplit(bill);
    expect(res.warnings).toContainEqual({
      code: 'PAYMENTS_MISMATCH',
      total: 0,
      paidTotal: 1,
    });
  });
});

// ---------------------------------------------------------------------------
// Ca 1: Bữa nhậu (5 người, itemized, nhiều người trả)
// ---------------------------------------------------------------------------

describe('Ca 1: Bữa nhậu (ledger model)', () => {
  /**
   * Items:
   *   Vịt   140.000  → Tùng, Thịnh, Khánh, Triệu  (4 người)
   *   Gà    160.000  → Tùng, Thịnh, Khánh, Triệu  (4 người)
   *   Hoành thánh 50.000 → all 5
   *
   * raw (equal split per item):
   *   Vịt:  140.000/4 = 35.000 each (Tùng, Thịnh, Khánh, Triệu)
   *   Gà:   160.000/4 = 40.000 each (Tùng, Thịnh, Khánh, Triệu)
   *   Hoành: 50.000/5 = 10.000 each (all)
   *   → Tùng=85k, Thịnh=85k, Khánh=85k, Triệu=85k, Cường=10k
   *
   * payments: Tùng 160k, Thịnh 140k, Khánh 0, Triệu 50k, Cường 0
   * net: +75k, +55k, -85k, -35k, -10k
   * settlements (greedy, tie-break by order):
   *   Khánh→Tùng 75k, Khánh→Thịnh 10k, Triệu→Thịnh 35k, Cường→Thịnh 10k
   */
  const TUNG = 'Tùng';
  const THINH = 'Thịnh';
  const KHANH = 'Khánh';
  const TRIEU = 'Triệu';
  const CUONG = 'Cường';

  const participantIds = [TUNG, THINH, KHANH, TRIEU, CUONG];

  const bill: Bill = {
    id: 'bua-nhau',
    title: 'Bữa nhậu',
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
    status: 'draft',
    mode: 'itemized',
    participantIds,
    payments: [
      { memberId: TUNG, amount: 160_000 },
      { memberId: THINH, amount: 140_000 },
      { memberId: TRIEU, amount: 50_000 },
    ],
    items: [
      {
        id: 'vit',
        name: 'Vịt',
        unitPrice: 140_000,
        quantity: 1,
        assigneeIds: [TUNG, THINH, KHANH, TRIEU],
      },
      {
        id: 'ga',
        name: 'Gà',
        unitPrice: 160_000,
        quantity: 1,
        assigneeIds: [TUNG, THINH, KHANH, TRIEU],
      },
      {
        id: 'hoanh',
        name: 'Hoành thánh',
        unitPrice: 50_000,
        quantity: 1,
        assigneeIds: participantIds,
      },
    ],
    extras: { vatBp: 0, serviceBp: 0, discount: { type: 'none' }, discountTiming: 'before_tax' },
    rounding: { unit: 0, mode: 'nearest' },
  };

  it('computes raw shares correctly', () => {
    const res = calculateSplit(bill);
    expect(res.total).toBe(350_000);
    const shareMap = Object.fromEntries(res.shares.map((s) => [s.memberId, s]));
    expect(shareMap[TUNG]?.raw).toBe(85_000);
    expect(shareMap[THINH]?.raw).toBe(85_000);
    expect(shareMap[KHANH]?.raw).toBe(85_000);
    expect(shareMap[TRIEU]?.raw).toBe(85_000);
    expect(shareMap[CUONG]?.raw).toBe(10_000);
  });

  it('computes net correctly', () => {
    const res = calculateSplit(bill);
    const shareMap = Object.fromEntries(res.shares.map((s) => [s.memberId, s]));
    expect(shareMap[TUNG]?.net).toBe(75_000);
    expect(shareMap[THINH]?.net).toBe(55_000);
    expect(shareMap[KHANH]?.net).toBe(-85_000);
    expect(shareMap[TRIEU]?.net).toBe(-35_000);
    expect(shareMap[CUONG]?.net).toBe(-10_000);
  });

  it('produces correct settlements (≤ n-1 = 4)', () => {
    const res = calculateSplit(bill);
    expect(res.settlements.length).toBeLessThanOrEqual(4);

    // After applying settlements all nets should resolve to 0
    const finalNet: Record<string, number> = {};
    for (const s of res.shares) finalNet[s.memberId] = s.net;
    for (const s of res.settlements) {
      finalNet[s.fromId] = (finalNet[s.fromId] ?? 0) + s.amount;
      finalNet[s.toId] = (finalNet[s.toId] ?? 0) - s.amount;
    }
    for (const [, v] of Object.entries(finalNet)) {
      expect(Math.abs(v)).toBe(0);
    }

    // Expected specific settlements
    expect(res.settlements).toContainEqual({ fromId: KHANH, toId: TUNG, amount: 75_000 });
    expect(res.settlements).toContainEqual({ fromId: KHANH, toId: THINH, amount: 10_000 });
    expect(res.settlements).toContainEqual({ fromId: TRIEU, toId: THINH, amount: 35_000 });
    expect(res.settlements).toContainEqual({ fromId: CUONG, toId: THINH, amount: 10_000 });
    expect(res.collected).toBe(130_000);
    expect(res.variance).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Ca 2: A/B/C/D/E chia đều, nhiều người trả
// ---------------------------------------------------------------------------

describe('Ca 2: A/B/C/D/E equal split, many payers', () => {
  /**
   * Total = 200k, 5 participants, unit=0 → each raw = 40k
   * payments: A 50k, B 30k, C 100k, D 0, E 20k
   * net: A +10k, B -10k, C +60k, D -40k, E -20k
   * settlements (greedy): D→C 40k, E→C 20k, B→A 10k
   */
  const participantIds = ['A', 'B', 'C', 'D', 'E'];

  const bill: Bill = {
    id: 'abcde',
    title: 'ABCDE',
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
    status: 'draft',
    mode: 'equal',
    participantIds,
    payments: [
      { memberId: 'A', amount: 50_000 },
      { memberId: 'B', amount: 30_000 },
      { memberId: 'C', amount: 100_000 },
      { memberId: 'E', amount: 20_000 },
    ],
    equalSubtotal: 200_000,
    items: [],
    extras: { vatBp: 0, serviceBp: 0, discount: { type: 'none' }, discountTiming: 'before_tax' },
    rounding: { unit: 0, mode: 'nearest' },
  };

  it('computes raw and net correctly', () => {
    const res = calculateSplit(bill);
    expect(res.total).toBe(200_000);
    const sm = Object.fromEntries(res.shares.map((s) => [s.memberId, s]));
    expect(sm['A']?.raw).toBe(40_000);
    expect(sm['B']?.raw).toBe(40_000);
    expect(sm['C']?.raw).toBe(40_000);
    expect(sm['D']?.raw).toBe(40_000);
    expect(sm['E']?.raw).toBe(40_000);
    expect(sm['A']?.net).toBe(10_000);
    expect(sm['B']?.net).toBe(-10_000);
    expect(sm['C']?.net).toBe(60_000);
    expect(sm['D']?.net).toBe(-40_000);
    expect(sm['E']?.net).toBe(-20_000);
  });

  it('produces correct settlements (≤ 4)', () => {
    const res = calculateSplit(bill);
    expect(res.settlements.length).toBeLessThanOrEqual(4);
    expect(res.settlements).toContainEqual({ fromId: 'D', toId: 'C', amount: 40_000 });
    expect(res.settlements).toContainEqual({ fromId: 'E', toId: 'C', amount: 20_000 });
    expect(res.settlements).toContainEqual({ fromId: 'B', toId: 'A', amount: 10_000 });
    expect(res.variance).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// settle() unit tests
// ---------------------------------------------------------------------------

describe('settle() unit tests', () => {
  const noRounding = { unit: 0 as const, mode: 'nearest' as const };

  it('single creditor vs debtors', () => {
    const net = { A: 60_000, B: -40_000, C: -20_000 };
    const { settlements } = settle(['A', 'B', 'C'], net, noRounding);
    expect(settlements.length).toBeLessThanOrEqual(2);
    const totalSent = settlements.reduce((a, s) => a + s.amount, 0);
    expect(totalSent).toBe(60_000);
  });

  it('zero net → no settlements', () => {
    const { settlements } = settle(['A', 'B'], { A: 0, B: 0 }, noRounding);
    expect(settlements).toHaveLength(0);
  });

  it('Σnet = 0 invariant: settlements balance out', () => {
    const net: Record<string, number> = {
      A: 10_000,
      B: -10_000,
      C: 60_000,
      D: -40_000,
      E: -20_000,
    };
    const { settlements } = settle(['A', 'B', 'C', 'D', 'E'], net, noRounding);
    const finalNet: Record<string, number> = { ...net };
    for (const s of settlements) {
      finalNet[s.fromId] = (finalNet[s.fromId] ?? 0) + s.amount;
      finalNet[s.toId] = (finalNet[s.toId] ?? 0) - s.amount;
    }
    for (const v of Object.values(finalNet)) {
      expect(v).toBe(0);
    }
    expect(settlements.length).toBeLessThanOrEqual(4); // n-1 = 5-1
  });

  it('applies rounding to each transfer', () => {
    // 15.500 → 2 people: each owes 7.750, rounds to 8.000 nearest 1000
    const net = { payer: 15_500, debtorA: -7_750, debtorB: -7_750 };
    const { settlements } = settle(['payer', 'debtorA', 'debtorB'], net, {
      unit: 1000,
      mode: 'nearest',
    });
    for (const s of settlements) {
      expect(s.amount % 1000).toBe(0);
    }
  });

  it('breaks equal creditor and debtor balances by participantIds order', () => {
    const net = { A: 50, B: 50, C: -50, D: -50 };
    const { settlements } = settle(['B', 'A', 'D', 'C'], net, noRounding);
    expect(settlements).toEqual([
      { fromId: 'D', toId: 'B', amount: 50 },
      { fromId: 'C', toId: 'A', amount: 50 },
    ]);
  });

  it('reports the sum of per-transfer rounding differences', () => {
    const net = { payer: 15_500, debtorA: -7_750, debtorB: -7_750 };
    const result = settle(['payer', 'debtorA', 'debtorB'], net, {
      unit: 1000,
      mode: 'nearest',
    });
    expect(result.settlements).toEqual([
      { fromId: 'debtorA', toId: 'payer', amount: 8_000 },
      { fromId: 'debtorB', toId: 'payer', amount: 8_000 },
    ]);
    expect(result.totalVariance).toBe(500);
    expect(result.varianceByMember).toEqual({
      payer: 500,
      debtorA: -250,
      debtorB: -250,
    });
  });
});

// ---------------------------------------------------------------------------
// Property-based invariants (250 seeded cases)
// ---------------------------------------------------------------------------

describe('SPEC 4.7 property-based invariants (250 seeded cases)', () => {
  const rng = createRng(20261128);
  const randInt = (min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min;
  const units: RoundingUnit[] = [0, 1000, 5000, 10000];
  const modes: RoundingMode[] = ['nearest', 'up', 'down'];
  const billModes: BillMode[] = ['equal', 'itemized'];

  it('satisfies all invariants across 250 randomized bills', () => {
    for (let t = 0; t < 250; t++) {
      const memberCount = randInt(1, 12);
      const participantIds = Array.from({ length: memberCount }, (_, i) => `M${i}`);
      const payerInList = rng() > 0.15;
      const payerMemberId = payerInList ? participantIds[randInt(0, memberCount - 1)]! : 'OUTSIDER';
      const mode = billModes[randInt(0, 1)]!;
      const unit = units[randInt(0, units.length - 1)]!;
      const roundingMode = modes[randInt(0, modes.length - 1)]!;

      const items =
        mode === 'itemized'
          ? Array.from({ length: randInt(1, 8) }, (_, idx) => {
              const assigneeCount = randInt(1, memberCount);
              const assignees = participantIds.slice(0, assigneeCount);
              return {
                id: `item-${idx}`,
                name: `Món ${idx}`,
                unitPrice: randInt(0, 2_000_000),
                quantity: randInt(1, 4),
                assigneeIds: assignees,
              };
            })
          : [];

      const discountTypeRoll = randInt(0, 2);
      const discount =
        discountTypeRoll === 0
          ? ({ type: 'none' } as const)
          : discountTypeRoll === 1
            ? ({ type: 'percent', bp: randInt(0, 5000) } as const)
            : ({ type: 'amount', amount: randInt(0, 500_000) } as const);

      const bill: Bill = {
        id: `prop-${t}`,
        title: `Test ${t}`,
        createdAt: 1700000000000,
        updatedAt: 1700000000000,
        status: 'draft',
        mode,
        participantIds,
        payments: [],
        equalSubtotal: mode === 'equal' ? randInt(0, 20_000_000) : undefined,
        items,
        extras: {
          vatBp: randInt(0, 1000),
          serviceBp: randInt(0, 1000),
          discount,
          discountTiming: rng() > 0.5 ? 'before_tax' : 'after_tax',
        },
        rounding: { unit, mode: roundingMode },
      };

      const computedTotal = calculateSplit(bill).total;
      bill.payments = [{ memberId: payerMemberId, amount: computedTotal }];

      const res1 = calculateSplit(bill);
      const res2 = calculateSplit(bill);

      // 7. Deterministic
      expect(res1).toEqual(res2);

      // 1. sum(base) === S
      const baseSum = res1.shares.reduce((acc, s) => acc + s.base, 0);
      expect(baseSum).toBe(res1.subtotal);

      // 2. sum(raw) === T
      const rawSum = res1.shares.reduce((acc, s) => acc + s.raw, 0);
      expect(rawSum).toBe(res1.total);
      expect(res1.shares.reduce((acc, s) => acc + s.net, 0)).toBe(0);
      expect(res1.warnings).not.toContainEqual(
        expect.objectContaining({ code: 'PAYMENTS_MISMATCH' }),
      );

      // 3, 4, 5. raw >= 0, rounding divisibility & error bounds
      for (const s of res1.shares) {
        expect(s.raw).toBeGreaterThanOrEqual(0);
        if (unit > 1) {
          expect(s.rounded % unit).toBe(0);
          if (roundingMode === 'nearest') {
            expect(Math.abs(s.rounded - s.raw)).toBeLessThanOrEqual(unit / 2);
          } else {
            expect(Math.abs(s.rounded - s.raw)).toBeLessThan(unit);
          }
        } else {
          expect(s.rounded).toBe(s.raw);
        }
      }

      // 6. payerNetCost = T - collected
      expect(res1.payerNetCost).toBe(res1.total - res1.collected);

      // 8. settlements <= n-1
      const n = new Set([...res1.shares.map((s) => s.memberId), payerMemberId]).size;
      expect(res1.settlements.length).toBeLessThanOrEqual(Math.max(0, n - 1));
    }
  });

  it('roundMoney and allocate handle empty weights', () => {
    expect(allocate(100_000, [])).toEqual([]);
    expect(allocate(100_000, [0, 0])).toEqual([0, 0]);
    expect(roundMoney(1234, 0, 'nearest')).toBe(1234);
  });
});
