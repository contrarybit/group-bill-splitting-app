import type { Money, RoundingMode, RoundingUnit } from '@/types';

/**
 * Rounds an integer VND amount according to unit (0 | 1000 | 5000 | 10000) and mode.
 */
export function roundMoney(x: Money, unit: RoundingUnit, mode: RoundingMode): Money {
  if (unit <= 1) {
    return x;
  }

  const bigX = BigInt(x);
  const bigUnit = BigInt(unit);

  switch (mode) {
    case 'nearest':
      return Number(((bigX * 2n + bigUnit) / (bigUnit * 2n)) * bigUnit);
    case 'up':
      return Number(((bigX + bigUnit - 1n) / bigUnit) * bigUnit);
    case 'down':
      return Number((bigX / bigUnit) * bigUnit);
  }
}
