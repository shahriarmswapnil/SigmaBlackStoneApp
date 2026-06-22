import { describe, it, expect } from 'vitest';
import {
  roundToTwoDecimals,
  recalculateAllocations,
  validateAllocationTotal,
} from './allocation';

describe('roundToTwoDecimals', () => {
  it('rounds 1.006 to 1.01', () => {
    expect(roundToTwoDecimals(1.006)).toBe(1.01);
  });

  it('rounds 1.004 to 1', () => {
    expect(roundToTwoDecimals(1.004)).toBe(1);
  });

  it('rounds 2.345 to 2.35', () => {
    expect(roundToTwoDecimals(2.345)).toBe(2.35);
  });

  it('leaves whole numbers unchanged', () => {
    expect(roundToTwoDecimals(5)).toBe(5);
  });

  it('handles zero', () => {
    expect(roundToTwoDecimals(0)).toBe(0);
  });

  it('handles negative numbers', () => {
    expect(roundToTwoDecimals(-1.236)).toBe(-1.24);
  });
});

describe('recalculateAllocations', () => {
  it('calculates amounts from total and percentages', () => {
    const result = recalculateAllocations(1000, [
      { id: 'a', percentage: 50 },
      { id: 'b', percentage: 30 },
      { id: 'c', percentage: 20 },
    ]);
    expect(result).toEqual([
      { id: 'a', percentage: 50, amount: 500 },
      { id: 'b', percentage: 30, amount: 300 },
      { id: 'c', percentage: 20, amount: 200 },
    ]);
  });

  it('rounds amounts to two decimals', () => {
    const result = recalculateAllocations(1000, [
      { id: 'a', percentage: 33.33 },
    ]);
    expect(result[0].amount).toBe(333.3);
  });

  it('handles zero total amount', () => {
    const result = recalculateAllocations(0, [
      { id: 'a', percentage: 50 },
    ]);
    expect(result[0].amount).toBe(0);
  });

  it('handles empty allocations array', () => {
    const result = recalculateAllocations(1000, []);
    expect(result).toEqual([]);
  });
});

describe('validateAllocationTotal', () => {
  it('returns valid when percentages sum to 100', () => {
    const result = validateAllocationTotal([
      { percentage: 50 },
      { percentage: 30 },
      { percentage: 20 },
    ]);
    expect(result).toEqual({ valid: true, total: 100 });
  });

  it('returns invalid with over-allocation message when sum exceeds 100', () => {
    const result = validateAllocationTotal([
      { percentage: 60 },
      { percentage: 50 },
    ]);
    expect(result.valid).toBe(false);
    expect(result.total).toBe(110);
    expect(result.message).toBe('Over-allocated by 10%');
  });

  it('returns invalid with under-allocation message when sum is below 100', () => {
    const result = validateAllocationTotal([
      { percentage: 30 },
      { percentage: 20 },
    ]);
    expect(result.valid).toBe(false);
    expect(result.total).toBe(50);
    expect(result.message).toBe('Under-allocated by 50%');
  });

  it('handles empty allocations (sum is 0)', () => {
    const result = validateAllocationTotal([]);
    expect(result.valid).toBe(false);
    expect(result.total).toBe(0);
    expect(result.message).toBe('Under-allocated by 100%');
  });

  it('handles floating point edge case summing to 100', () => {
    const result = validateAllocationTotal([
      { percentage: 33.33 },
      { percentage: 33.33 },
      { percentage: 33.34 },
    ]);
    expect(result.valid).toBe(true);
    expect(result.total).toBe(100);
  });
});
