import { formatBp, formatVnd } from './format';
import { MAX_MONEY, mulDivFloor, mulDivRound, pct } from './math';
import { parseMoneyInput, parsePercentToBp } from './parse';

describe('lib/money/math', () => {
  it('computes mulDivFloor and mulDivRound accurately for large numbers without overflow', () => {
    expect(mulDivFloor(500_000_000, 500_000_000, 1_000_000_000)).toBe(250_000_000);
    expect(mulDivRound(1, 1, 2)).toBe(1); // half-up
    expect(mulDivRound(1, 1, 3)).toBe(0);
    expect(mulDivRound(2, 1, 3)).toBe(1);
    expect(mulDivRound(405_000, 500, 10_000)).toBe(20_250);
  });

  it('throws when divisor is <= 0', () => {
    expect(() => mulDivFloor(100, 1, 0)).toThrow(RangeError);
    expect(() => mulDivRound(100, 1, -1)).toThrow(RangeError);
  });

  it('computes pct with basis points using half-up rounding', () => {
    expect(pct(450_000, 1000)).toBe(45_000);
    expect(pct(405_000, 500)).toBe(20_250);
    expect(pct(425_250, 800)).toBe(34_020);
    expect(pct(15, 500)).toBe(1); // 0.75 -> 1
    expect(pct(10, 500)).toBe(1); // 0.5 -> 1 (half-up)
    expect(pct(9, 500)).toBe(0); // 0.45 -> 0
  });
});

describe('lib/money/parse', () => {
  it('parses standard integer and thousand-separated formats', () => {
    expect(parseMoneyInput('0')).toBe(0);
    expect(parseMoneyInput('150000')).toBe(150_000);
    expect(parseMoneyInput('150.000')).toBe(150_000);
    expect(parseMoneyInput('150,000')).toBe(150_000);
    expect(parseMoneyInput('1.250.000')).toBe(1_250_000);
    expect(parseMoneyInput(' 150 000 đ ')).toBe(150_000);
    expect(parseMoneyInput('999999999')).toBe(MAX_MONEY);
  });

  it('parses shorthand k / tr / m formats', () => {
    expect(parseMoneyInput('150k')).toBe(150_000);
    expect(parseMoneyInput('150K')).toBe(150_000);
    expect(parseMoneyInput('1.5k')).toBe(1_500);
    expect(parseMoneyInput('1,5k')).toBe(1_500);
    expect(parseMoneyInput('1tr')).toBe(1_000_000);
    expect(parseMoneyInput('1m')).toBe(1_000_000);
    expect(parseMoneyInput('1tr2')).toBe(1_200_000);
    expect(parseMoneyInput('1tr25')).toBe(1_250_000);
    expect(parseMoneyInput('1m5')).toBe(1_500_000);
    expect(parseMoneyInput('1.5tr')).toBe(1_500_000);
    expect(parseMoneyInput('1,25m')).toBe(1_250_000);
  });

  it('returns null for invalid, negative, or overflowing inputs', () => {
    expect(parseMoneyInput('')).toBeNull();
    expect(parseMoneyInput('   ')).toBeNull();
    expect(parseMoneyInput('abc')).toBeNull();
    expect(parseMoneyInput('-150000')).toBeNull();
    expect(parseMoneyInput('150.00')).toBeNull();
    expect(parseMoneyInput('150,0')).toBeNull();
    expect(parseMoneyInput('1000000000')).toBeNull();
    expect(parseMoneyInput('1000tr')).toBeNull();
    expect(parseMoneyInput('1tr1234567')).toBeNull();
  });

  it('parses percentage strings to basis points', () => {
    expect(parsePercentToBp('0')).toBe(0);
    expect(parsePercentToBp('8')).toBe(800);
    expect(parsePercentToBp('8%')).toBe(800);
    expect(parsePercentToBp('5,5')).toBe(550);
    expect(parsePercentToBp('5.5')).toBe(550);
    expect(parsePercentToBp('5.25')).toBe(525);
    expect(parsePercentToBp('100')).toBe(10_000);
    expect(parsePercentToBp('')).toBeNull();
    expect(parsePercentToBp('-5')).toBeNull();
    expect(parsePercentToBp('101')).toBeNull();
    expect(parsePercentToBp('5.555')).toBeNull();
    expect(parsePercentToBp('abc')).toBeNull();
  });
});

describe('lib/money/format', () => {
  it('formats VND amounts with dot separators', () => {
    expect(formatVnd(0)).toBe('0đ');
    expect(formatVnd(592)).toBe('592đ');
    expect(formatVnd(150_000)).toBe('150.000đ');
    expect(formatVnd(1_250_000)).toBe('1.250.000đ');
    expect(formatVnd(-592)).toBe('-592đ');
  });

  it('formats basis points to Vietnamese percentage', () => {
    expect(formatBp(0)).toBe('0%');
    expect(formatBp(800)).toBe('8%');
    expect(formatBp(550)).toBe('5,5%');
    expect(formatBp(525)).toBe('5,25%');
  });
});
