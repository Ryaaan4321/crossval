import { describe, it, expect } from 'vitest';
import { roundMoney, sumMoney, toMoney } from '../../src/utils/money.js';

describe('roundMoney', () => {
  it('rounds to 2 decimal places', () => {
    expect(roundMoney(10.005)).toBeCloseTo(10.01, 2); 
    expect(roundMoney(10.004)).toBe(10);
    expect(roundMoney(10.126)).toBe(10.13);
  });

  it('handles negative numbers by rounding magnitude, not truncating toward zero', () => {
    expect(roundMoney(-10.005)).toBeCloseTo(-10.01, 2);
    expect(roundMoney(-5.555)).toBeCloseTo(-5.56, 2);
  });

  it('handles zero', () => {
    expect(roundMoney(0)).toBe(0);
  });

  it('throws on non-finite input', () => {
    expect(() => roundMoney(NaN)).toThrow();
    expect(() => roundMoney(Infinity)).toThrow();
    expect(() => roundMoney(-Infinity)).toThrow();
  });

  it('is idempotent', () => {
    const once = roundMoney(19.999);
    expect(roundMoney(once)).toBe(once);
  });
});

describe('sumMoney', () => {
  it('sums an array and rounds the result', () => {
    expect(sumMoney([1.1, 2.2, 3.3])).toBeCloseTo(6.6, 2);
  });

  it('avoids classic float drift over many additions', () => {
    const values = Array(10).fill(0.1);
    expect(sumMoney(values)).toBe(1);
  });

  it('returns 0 for an empty array', () => {
    expect(sumMoney([])).toBe(0);
  });

  it('handles a mix of positive and negative values', () => {
    expect(sumMoney([10, -3.333, -3.333])).toBeCloseTo(3.33, 2);
  });
});

describe('toMoney', () => {
  it('is an alias for roundMoney', () => {
    expect(toMoney(1.005)).toBe(roundMoney(1.005));
  });
});