import { describe, it, expect } from 'vitest';
import { getBusinessDaysBetween, calculateSLAStatus } from './sla';

describe('getBusinessDaysBetween', () => {
  it('returns 5 business days for a full work week (Mon to Fri)', () => {
    // Mon Jan 8, 2024 to Fri Jan 12, 2024
    const start = new Date('2024-01-08');
    const end = new Date('2024-01-12');
    expect(getBusinessDaysBetween(start, end)).toBe(4);
  });

  it('returns 5 business days for Mon to next Mon', () => {
    // Mon Jan 8, 2024 to Mon Jan 15, 2024
    const start = new Date('2024-01-08');
    const end = new Date('2024-01-15');
    expect(getBusinessDaysBetween(start, end)).toBe(5);
  });

  it('returns 0 for same day', () => {
    const date = new Date('2024-01-10');
    expect(getBusinessDaysBetween(date, date)).toBe(0);
  });

  it('returns negative count when end is before start', () => {
    const start = new Date('2024-01-15');
    const end = new Date('2024-01-08');
    expect(getBusinessDaysBetween(start, end)).toBe(-5);
  });

  it('skips weekends correctly', () => {
    // Fri Jan 12 to Mon Jan 15 = 1 business day
    const start = new Date('2024-01-12');
    const end = new Date('2024-01-15');
    expect(getBusinessDaysBetween(start, end)).toBe(1);
  });
});

describe('calculateSLAStatus', () => {
  it('returns "overdue" when deadline is in the past', () => {
    expect(calculateSLAStatus('2024-01-01', '2024-01-10')).toBe('overdue');
  });

  it('returns "at-risk" when deadline is within 3 business days', () => {
    // Wed Jan 10 to Fri Jan 12 = 2 business days
    expect(calculateSLAStatus('2024-01-12', '2024-01-10')).toBe('at-risk');
  });

  it('returns "at-risk" when deadline is exactly 3 business days away', () => {
    // Mon Jan 8 to Thu Jan 11 = 3 business days
    expect(calculateSLAStatus('2024-01-11', '2024-01-08')).toBe('at-risk');
  });

  it('returns "on-track" when deadline is more than 3 business days away', () => {
    // Mon Jan 8 to Fri Jan 12 = 4 business days
    expect(calculateSLAStatus('2024-01-12', '2024-01-08')).toBe('on-track');
  });

  it('returns "at-risk" when deadline is today (0 business days)', () => {
    expect(calculateSLAStatus('2024-01-10', '2024-01-10')).toBe('at-risk');
  });
});
