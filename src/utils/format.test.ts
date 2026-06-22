import { describe, it, expect } from 'vitest';
import { formatCurrency } from './format';

describe('formatCurrency', () => {
  it('formats a simple dollar amount', () => {
    expect(formatCurrency(1234.56)).toBe('$1,234.56');
  });

  it('formats zero', () => {
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('adds comma separators for thousands', () => {
    expect(formatCurrency(1000000)).toBe('$1,000,000.00');
  });

  it('rounds to two decimal places', () => {
    expect(formatCurrency(99.999)).toBe('$100.00');
  });

  it('formats large fund-size amounts', () => {
    expect(formatCurrency(30000000000)).toBe('$30,000,000,000.00');
  });

  it('handles small amounts', () => {
    expect(formatCurrency(0.01)).toBe('$0.01');
  });
});
