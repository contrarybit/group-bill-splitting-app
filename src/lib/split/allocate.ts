import { mulDivFloor } from '@/lib/money/math';
import type { Money } from '@/types';

/**
 * Allocates an integer total proportionally by weights using the Largest Remainder Method.
 * Invariant: sum(result) === total (when sum(weights) > 0).
 * Tie-break is deterministic: smaller index wins first.
 */
export function allocate(total: Money, weights: readonly number[]): Money[] {
  if (weights.length === 0) {
    return [];
  }

  let totalWeight = 0;
  for (const w of weights) {
    totalWeight += w;
  }

  if (totalWeight <= 0) {
    return weights.map(() => 0);
  }

  const bigTotal = BigInt(total);
  const bigW = BigInt(totalWeight);

  const floors: Money[] = new Array<Money>(weights.length).fill(0);
  const rems: bigint[] = new Array<bigint>(weights.length).fill(0n);
  const indices: number[] = new Array<number>(weights.length);

  let floorSum = 0;
  for (let i = 0; i < weights.length; i++) {
    const w = weights[i] ?? 0;
    const f = mulDivFloor(total, w, totalWeight);
    floors[i] = f;
    floorSum += f;
    rems[i] = (bigTotal * BigInt(w)) % bigW;
    indices[i] = i;
  }

  const left = total - floorSum;
  indices.sort((a, b) => {
    const remA = rems[a] ?? 0n;
    const remB = rems[b] ?? 0n;
    if (remA > remB) return -1;
    if (remA < remB) return 1;
    return a - b;
  });

  for (let k = 0; k < left; k++) {
    const idx = indices[k];
    if (idx !== undefined) {
      floors[idx] = (floors[idx] ?? 0) + 1;
    }
  }

  return floors;
}
