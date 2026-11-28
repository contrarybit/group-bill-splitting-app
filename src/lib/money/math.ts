import type { Bp, Money } from '@/types';

export const MAX_MONEY: Money = 999_999_999;

/**
 * Computes floor((a * b) / c) using BigInt to avoid 2^53 overflow.
 */
export function mulDivFloor(a: number, b: number, c: number): number {
  if (c <= 0) {
    throw new RangeError('Divisor c must be > 0');
  }
  return Number((BigInt(a) * BigInt(b)) / BigInt(c));
}

/**
 * Computes round-half-up((a * b) / c) for non-negative integers using BigInt:
 * floor((2ab + c) / 2c).
 */
export function mulDivRound(a: number, b: number, c: number): number {
  if (c <= 0) {
    throw new RangeError('Divisor c must be > 0');
  }
  return Number((BigInt(a) * BigInt(b) * 2n + BigInt(c)) / (BigInt(c) * 2n));
}

/**
 * Computes percentage of an integer VNĐ amount from basis points (10% = 1000 bp).
 */
export function pct(amount: Money, bp: Bp): Money {
  return mulDivRound(amount, bp, 10_000);
}
