import { pct } from '@/lib/money/math';
import type { Bill, Money, PersonShare, SplitResult, SplitWarning } from '@/types';
import { allocate } from './allocate';
import { roundMoney } from './rounding';
import { settle } from './settle';

const OVERRIDE_MISMATCH_THRESHOLD: Money = 1_000;

/**
 * Pure calculation of bill split, extras, rounding, settlements per SPEC sections 4.
 * Uses the ledger model: bill.payments[] replaces the old single payerId.
 */
export function calculateSplit(bill: Bill): SplitResult {
  const warnings: SplitWarning[] = [];
  const participantCount = bill.participantIds.length;
  const participantIndex = new Map<string, number>();

  for (let i = 0; i < participantCount; i++) {
    const memberId = bill.participantIds[i];
    if (memberId !== undefined) {
      participantIndex.set(memberId, i);
    }
  }

  let subtotal: Money = 0;
  const itemSubtotals: Record<string, Money> = {};
  let bases: Money[];

  if (bill.mode === 'equal') {
    subtotal = Math.max(0, Math.trunc(bill.equalSubtotal ?? 0));
    bases = allocate(
      subtotal,
      bill.participantIds.map(() => 1),
    );
  } else {
    bases = new Array<Money>(participantCount).fill(0);
    for (let itemIndex = 0; itemIndex < bill.items.length; itemIndex++) {
      const item = bill.items[itemIndex];
      if (!item) continue;
      const lineTotal = item.unitPrice * item.quantity;
      itemSubtotals[item.id] = lineTotal;

      const validAssignees: number[] = [];
      for (const assigneeId of item.assigneeIds) {
        const idx = participantIndex.get(assigneeId);
        if (idx !== undefined) {
          validAssignees.push(idx);
        }
      }

      if (validAssignees.length === 0) {
        warnings.push({ code: 'ITEM_NO_ASSIGNEE', itemId: item.id });
        continue;
      }

      subtotal += lineTotal;

      const n = validAssignees.length;
      const q = Math.floor(lineTotal / n);
      const r = lineTotal % n;
      const start = itemIndex % n;

      for (let k = 0; k < n; k++) {
        const memberIdx = validAssignees[k];
        if (memberIdx !== undefined) {
          const extraOne = (k - start + n) % n < r ? 1 : 0;
          bases[memberIdx] = (bases[memberIdx] ?? 0) + q + extraOne;
        }
      }
    }
  }

  if (subtotal === 0) {
    warnings.push({ code: 'ZERO_SUBTOTAL' });
  }

  let discountAmount: Money = 0;
  const { discount } = bill.extras;
  if (discount.type === 'percent') {
    discountAmount = pct(subtotal, discount.bp);
  } else if (discount.type === 'amount') {
    if (discount.amount > subtotal) {
      warnings.push({ code: 'DISCOUNT_EXCEEDS_SUBTOTAL' });
    }
    discountAmount = Math.min(discount.amount, subtotal);
  }

  let serviceAmount: Money;
  let vatAmount: Money;
  let computedTotal: Money;

  if (bill.extras.discountTiming === 'before_tax') {
    const net = subtotal - discountAmount;
    serviceAmount = pct(net, bill.extras.serviceBp);
    vatAmount = pct(net + serviceAmount, bill.extras.vatBp);
    computedTotal = net + serviceAmount + vatAmount;
  } else {
    serviceAmount = pct(subtotal, bill.extras.serviceBp);
    vatAmount = pct(subtotal + serviceAmount, bill.extras.vatBp);
    computedTotal = Math.max(0, subtotal + serviceAmount + vatAmount - discountAmount);
  }

  let total = computedTotal;
  if (bill.extras.totalOverride !== undefined) {
    total = bill.extras.totalOverride;
    if (Math.abs(computedTotal - total) > OVERRIDE_MISMATCH_THRESHOLD) {
      warnings.push({
        code: 'TOTAL_OVERRIDE_MISMATCH',
        computed: computedTotal,
        override: total,
      });
    }
  }

  // Build paid map from payments[]
  const paidMap = new Map<string, Money>();
  let paidTotal: Money = 0;
  for (const p of bill.payments) {
    paidMap.set(p.memberId, (paidMap.get(p.memberId) ?? 0) + p.amount);
    paidTotal += p.amount;
  }

  if (paidTotal !== total) {
    warnings.push({ code: 'PAYMENTS_MISMATCH', total, paidTotal });
  }

  const raws =
    bill.mode === 'equal'
      ? allocate(
          total,
          bill.participantIds.map(() => 1),
        )
      : allocate(total, bases);

  const shares: PersonShare[] = [];
  // net map includes all participants + any payers outside participantIds
  const netMap: Record<string, number> = {};

  for (let i = 0; i < participantCount; i++) {
    const memberId = bill.participantIds[i];
    if (memberId === undefined) continue;

    const base = bases[i] ?? 0;
    const raw = raws[i] ?? 0;
    const extras = raw - base;
    const rounded = roundMoney(raw, bill.rounding.unit, bill.rounding.mode);
    const paid: Money = paidMap.get(memberId) ?? 0;
    const net = paid - raw;

    netMap[memberId] = net;

    shares.push({ memberId, base, raw, extras, rounded, paid, net });
  }

  // Include payers outside the participant list as zero-cost ledger creditors.
  for (const [memberId, amount] of paidMap) {
    if (!participantIndex.has(memberId)) {
      netMap[memberId] = amount;
      shares.push({
        memberId,
        base: 0,
        raw: 0,
        extras: 0,
        paid: amount,
        net: amount,
        rounded: 0,
      });
    }
  }

  // Run greedy settlement
  const { settlements, varianceByMember, totalVariance } = settle(
    bill.participantIds,
    netMap,
    bill.rounding,
  );

  // Backward-compatible summary fields retained for existing callers.
  const collected: Money = settlements.reduce((acc, s) => acc + s.amount, 0);
  const settlementTotalsByRecipient: Record<string, Money> = {};
  for (const settlement of settlements) {
    settlementTotalsByRecipient[settlement.toId] =
      (settlementTotalsByRecipient[settlement.toId] ?? 0) + settlement.amount;
  }
  const orderIndex = new Map(bill.participantIds.map((memberId, index) => [memberId, index]));
  const largestRecipientId =
    shares
      .filter((share) => share.net > 0)
      .sort((a, b) => {
        if (a.net !== b.net) return b.net - a.net;
        return (
          (orderIndex.get(a.memberId) ?? Number.MAX_SAFE_INTEGER) -
          (orderIndex.get(b.memberId) ?? Number.MAX_SAFE_INTEGER)
        );
      })[0]?.memberId ?? null;
  const variance = totalVariance;
  const payerNetCost: Money = total - collected;

  return {
    subtotal,
    discountAmount,
    serviceAmount,
    vatAmount,
    total,
    shares,
    paidTotal,
    paymentDifference: total - paidTotal,
    itemSubtotals,
    settlements,
    settlementTotalsByRecipient,
    largestRecipientId,
    varianceMagnitude: Math.abs(variance),
    varianceByMember,
    collected,
    variance,
    payerNetCost,
    warnings,
  };
}
