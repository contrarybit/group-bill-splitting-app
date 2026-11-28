import type { Money, RoundingConfig, Settlement } from '@/types';
import { roundMoney } from './rounding';

export interface SettleResult {
  settlements: Settlement[];
  /** Rounding remainder per member: positive = received more than raw net, negative = received less */
  varianceByMember: Record<string, number>;
  /** Sum of all rounding variances (usually 0 or small) */
  totalVariance: number;
}

/**
 * Greedy debt-minimisation algorithm (SPEC 4.5).
 *
 * @param participantIds  Ordered list; determines tie-break (earlier index = higher priority).
 * @param net             Map memberId → net (positive = creditor, negative = debtor).
 *                        Members not in participantIds but present in net are appended in
 *                        insertion order for tie-breaking.
 * @param rounding        Applied to each individual transfer amount.
 *
 * Invariants guaranteed:
 *   - settlements.length <= n - 1  (n = number of distinct members in net)
 *   - Σ net == 0 (caller must ensure this; function does not re-check)
 *   - Deterministic given same inputs
 */
export function settle(
  participantIds: readonly string[],
  net: Readonly<Record<string, number>>,
  rounding: RoundingConfig,
): SettleResult {
  // Build a canonical ordering: participantIds first, then any extra payers
  const orderMap = new Map<string, number>();
  participantIds.forEach((id, i) => orderMap.set(id, i));
  let nextIdx = participantIds.length;
  for (const id of Object.keys(net)) {
    if (!orderMap.has(id)) {
      orderMap.set(id, nextIdx++);
    }
  }

  // Mutable remaining net amounts (fractional cents allowed internally)
  const rem = new Map<string, number>();
  for (const [id, v] of Object.entries(net)) {
    if (v !== 0) rem.set(id, v);
  }

  const settlements: Settlement[] = [];
  let totalVariance = 0;

  while (rem.size >= 2) {
    // Find largest creditor and largest debtor, tie-break by order index (ascending = earlier)
    let bestCreditorId = '';
    let bestCreditorVal = 0;
    let bestDebtorId = '';
    let bestDebtorVal = 0; // most negative

    for (const [id, v] of rem) {
      if (v > 0) {
        if (
          v > bestCreditorVal ||
          (v === bestCreditorVal && (orderMap.get(id) ?? Infinity) < (orderMap.get(bestCreditorId) ?? Infinity))
        ) {
          bestCreditorVal = v;
          bestCreditorId = id;
        }
      } else if (v < 0) {
        if (
          v < bestDebtorVal ||
          (v === bestDebtorVal && (orderMap.get(id) ?? Infinity) < (orderMap.get(bestDebtorId) ?? Infinity))
        ) {
          bestDebtorVal = v;
          bestDebtorId = id;
        }
      }
    }

    if (!bestCreditorId || !bestDebtorId) break;

    const rawTransfer = Math.min(bestCreditorVal, -bestDebtorVal);
    const amount = roundMoney(rawTransfer as Money, rounding.unit, rounding.mode);
    totalVariance += amount - rawTransfer;

    if (amount > 0) {
      settlements.push({ fromId: bestDebtorId, toId: bestCreditorId, amount });
    }

    // Subtract the raw (unrounded) amount from both sides
    const newCreditor = bestCreditorVal - rawTransfer;
    const newDebtor = bestDebtorVal + rawTransfer;

    if (Math.abs(newCreditor) < 0.5) {
      rem.delete(bestCreditorId);
    } else {
      rem.set(bestCreditorId, newCreditor);
    }

    if (Math.abs(newDebtor) < 0.5) {
      rem.delete(bestDebtorId);
    } else {
      rem.set(bestDebtorId, newDebtor);
    }
  }

  // Compute per-member variance: (amount actually received/sent via settlements) - net
  const varianceByMember: Record<string, number> = {};
  for (const id of orderMap.keys()) {
    varianceByMember[id] = 0;
  }
  for (const s of settlements) {
    varianceByMember[s.toId] = (varianceByMember[s.toId] ?? 0) + s.amount;
    varianceByMember[s.fromId] = (varianceByMember[s.fromId] ?? 0) - s.amount;
  }
  // Subtract the ideal net
  for (const [id, v] of Object.entries(net)) {
    varianceByMember[id] = (varianceByMember[id] ?? 0) - v;
  }

  return { settlements, varianceByMember, totalVariance };
}
