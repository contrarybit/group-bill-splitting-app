import { MAX_MONEY } from './math';
import type { Bp, Money } from '@/types';

const THOUSAND_GROUP_REGEX = /^\d{1,3}(?:[.,]\d{3})+$/;
const PLAIN_DIGITS_REGEX = /^\d+$/;
const MILLION_SHORTHAND_REGEX = /^(\d+)(?:tr|m)(\d*)$/;
const DECIMAL_MILLION_REGEX = /^(\d+)[.,](\d{1,6})(?:tr|m)$/;
const SUFFIX_K_INT_REGEX = /^(\d+)k$/;
const SUFFIX_K_DECIMAL_REGEX = /^(\d+)[.,](\d{1,3})k$/;

function validateMoneyBounds(value: number): Money | null {
  if (!Number.isSafeInteger(value) || value < 0 || value > MAX_MONEY) {
    return null;
  }
  return value;
}

/**
 * Parses Vietnamese money input into integer VND (0..999_999_999).
 * Supports: 150000, 150.000, 150,000, 150k, 1tr, 1m, 1tr2, 1.5tr, 1.5k.
 * Returns null for invalid, negative, or out-of-range inputs.
 */
export function parseMoneyInput(raw: string): Money | null {
  const cleaned = raw.trim().toLowerCase().replace(/\s+/g, '').replace(/đ$|vnd$/i, '');
  if (!cleaned) {
    return null;
  }

  // 1tr, 1m, 1tr2, 1tr25, 1m5
  const millionShorthand = MILLION_SHORTHAND_REGEX.exec(cleaned);
  if (millionShorthand) {
    const whole = Number(millionShorthand[1]);
    const frac = millionShorthand[2] ?? '';
    if (frac.length > 6) {
      return null;
    }
    const fracValue = frac ? Number(frac.padEnd(6, '0')) : 0;
    return validateMoneyBounds(whole * 1_000_000 + fracValue);
  }

  // 1.5tr, 1,25m
  const decimalMillion = DECIMAL_MILLION_REGEX.exec(cleaned);
  if (decimalMillion) {
    const whole = Number(decimalMillion[1]);
    const frac = decimalMillion[2] ?? '';
    const fracValue = Number(frac.padEnd(6, '0'));
    return validateMoneyBounds(whole * 1_000_000 + fracValue);
  }

  // 150k
  const kInt = SUFFIX_K_INT_REGEX.exec(cleaned);
  if (kInt) {
    return validateMoneyBounds(Number(kInt[1]) * 1_000);
  }

  // 1.5k, 1,5k
  const kDecimal = SUFFIX_K_DECIMAL_REGEX.exec(cleaned);
  if (kDecimal) {
    const whole = Number(kDecimal[1]);
    const frac = kDecimal[2] ?? '';
    const fracValue = Number(frac.padEnd(3, '0'));
    return validateMoneyBounds(whole * 1_000 + fracValue);
  }

  // 150000
  if (PLAIN_DIGITS_REGEX.test(cleaned)) {
    return validateMoneyBounds(Number(cleaned));
  }

  // 150.000 or 150,000 or 1.250.000
  if (THOUSAND_GROUP_REGEX.test(cleaned)) {
    const digits = cleaned.replace(/[.,]/g, '');
    return validateMoneyBounds(Number(digits));
  }

  return null;
}

/**
 * Parses a percentage string (e.g. "8", "5,5", "5.5", "10%") into basis points (0..10_000).
 * Supports up to 2 decimal places without using parseFloat.
 */
export function parsePercentToBp(raw: string): Bp | null {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(/%$/, '');
  if (!cleaned) {
    return null;
  }

  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(cleaned);
  if (!match) {
    return null;
  }

  const whole = Number(match[1]);
  const frac = match[2] ?? '';
  const fracBp = frac ? Number(frac.padEnd(2, '0')) : 0;
  const bp = whole * 100 + fracBp;

  if (!Number.isSafeInteger(bp) || bp < 0 || bp > 10_000) {
    return null;
  }
  return bp;
}
