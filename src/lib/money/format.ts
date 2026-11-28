import type { Bp, Money } from '@/types';

/**
 * Formats integer VND using dot thousand separators (e.g. 150000 -> "150.000đ").
 * Does not rely on Intl / toLocaleString for consistent Hermes/Android output.
 */
export function formatVnd(amount: Money): string {
  const intAmount = Math.trunc(amount);
  const sign = intAmount < 0 ? '-' : '';
  const absStr = Math.abs(intAmount).toString();
  const formatted = absStr.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}${formatted}đ`;
}

/**
 * Formats basis points into Vietnamese percentage display (e.g. 800 -> "8%", 550 -> "5,5%").
 */
export function formatBp(bp: Bp): string {
  const whole = Math.trunc(bp / 100);
  const rem = Math.abs(bp % 100);
  if (rem === 0) {
    return `${whole}%`;
  }
  const fracStr = rem.toString().padStart(2, '0').replace(/0+$/, '');
  return `${whole},${fracStr}%`;
}
