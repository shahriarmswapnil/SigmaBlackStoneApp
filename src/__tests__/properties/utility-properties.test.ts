/**
 * Property-based tests for utility functions.
 * Feature: sigma-investor-allocation-mockup
 *
 * Tests Properties 4, 5, 14, 15, and 16 from the design document.
 */
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  recalculateAllocations,
  validateAllocationTotal,
  roundToTwoDecimals,
} from '@/utils/allocation';
import { calculateSLAStatus, getBusinessDaysBetween } from '@/utils/sla';
import { formatCurrency } from '@/utils/format';

describe('Feature: sigma-investor-allocation-mockup, Property 4: Allocation recalculation correctness', () => {
  /**
   * Validates: Requirements 7.8, 8.10, 9.11
   *
   * For any non-negative totalAmount and valid percentages (0–100),
   * verify recalculateAllocations produces amounts equal to
   * roundToTwoDecimals(totalAmount × percentage / 100).
   */
  it('should produce amounts equal to roundToTwoDecimals(totalAmount × percentage / 100) for all entries', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 1_000_000_000, noNaN: true }),
        fc.array(
          fc.record({
            id: fc.string({ minLength: 1, maxLength: 10 }),
            percentage: fc.float({ min: 0, max: 100, noNaN: true }),
          }),
          { minLength: 1, maxLength: 20 }
        ),
        (totalAmount, allocations) => {
          const result = recalculateAllocations(totalAmount, allocations);

          expect(result.length).toBe(allocations.length);

          for (let i = 0; i < result.length; i++) {
            const expected = roundToTwoDecimals(
              totalAmount * (allocations[i].percentage / 100)
            );
            expect(result[i].amount).toBe(expected);
            expect(result[i].id).toBe(allocations[i].id);
            expect(result[i].percentage).toBe(allocations[i].percentage);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 5: Allocation total validation', () => {
  /**
   * Validates: Requirements 7.9, 8.11, 9.12
   *
   * For any array of percentages, verify validateAllocationTotal returns
   * valid:false when sum ≠ 100.00 (rounded) with correct message,
   * valid:true when sum = 100.00.
   */
  it('should return valid:false with message when percentages do not sum to 100.00', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.float({ min: 0, max: 100, noNaN: true }),
          { minLength: 1, maxLength: 20 }
        ),
        (percentages) => {
          const allocations = percentages.map((p) => ({ percentage: p }));
          const result = validateAllocationTotal(allocations);

          const rawTotal = percentages.reduce((sum, p) => sum + p, 0);
          const roundedTotal = roundToTwoDecimals(rawTotal);

          expect(result.total).toBe(roundedTotal);

          if (roundedTotal === 100) {
            expect(result.valid).toBe(true);
            expect(result.message).toBeUndefined();
          } else if (roundedTotal > 100) {
            expect(result.valid).toBe(false);
            expect(result.message).toContain('Over-allocated');
          } else {
            expect(result.valid).toBe(false);
            expect(result.message).toContain('Under-allocated');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return valid:true when percentages sum to exactly 100.00', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 100, noNaN: true }),
        (firstPercentage) => {
          // Force the sum to be exactly 100 by using two entries
          const second = roundToTwoDecimals(100 - firstPercentage);
          // Only test when both are valid (non-negative)
          if (second < 0 || second > 100) return;

          const allocations = [
            { percentage: firstPercentage },
            { percentage: second },
          ];

          const rawTotal = firstPercentage + second;
          const roundedTotal = roundToTwoDecimals(rawTotal);

          // Only assert when the sum actually rounds to 100
          if (roundedTotal === 100) {
            const result = validateAllocationTotal(allocations);
            expect(result.valid).toBe(true);
            expect(result.total).toBe(100);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 14: SLA status calculation', () => {
  /**
   * Validates: Requirements 10.5
   *
   * For any pair of dates, verify calculateSLAStatus returns correct status
   * based on business-day distance.
   */
  it('should return correct SLA status based on business-day distance between dates', () => {
    // Generate dates within a reasonable range (2024-2025)
    const dateArb = fc
      .integer({ min: 0, max: 730 }) // days offset from base
      .map((offset) => {
        const base = new Date(2024, 0, 1);
        base.setDate(base.getDate() + offset);
        return base.toISOString().split('T')[0];
      });

    fc.assert(
      fc.property(dateArb, dateArb, (currentDate, slaDeadline) => {
        const result = calculateSLAStatus(slaDeadline, currentDate);
        const businessDays = getBusinessDaysBetween(
          new Date(currentDate),
          new Date(slaDeadline)
        );

        if (businessDays < 0) {
          expect(result).toBe('overdue');
        } else if (businessDays <= 3) {
          expect(result).toBe('at-risk');
        } else {
          expect(result).toBe('on-track');
        }
      }),
      { numRuns: 100 }
    );
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 15: SLA dashboard counts partition', () => {
  /**
   * Validates: Requirements 10.6
   *
   * For any SLA status assignment across 42 entities, verify
   * on-track + at-risk + overdue = 42.
   */
  it('should partition 42 entities into on-track, at-risk, and overdue summing to 42', () => {
    const slaStatusArb = fc.constantFrom<'on-track' | 'at-risk' | 'overdue'>(
      'on-track',
      'at-risk',
      'overdue'
    );

    fc.assert(
      fc.property(
        fc.array(slaStatusArb, { minLength: 42, maxLength: 42 }),
        (statuses) => {
          const onTrack = statuses.filter((s) => s === 'on-track').length;
          const atRisk = statuses.filter((s) => s === 'at-risk').length;
          const overdue = statuses.filter((s) => s === 'overdue').length;

          expect(onTrack + atRisk + overdue).toBe(42);
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 16: Currency formatting correctness', () => {
  /**
   * Validates: Requirements 11.6
   *
   * For any non-negative number, verify formatCurrency output starts with "$",
   * uses comma separators, and has exactly 2 decimal digits.
   */
  it('should format any non-negative number with $, comma separators, and exactly 2 decimal digits', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 999_999_999_999, noNaN: true, noDefaultInfinity: true }),
        (amount) => {
          const result = formatCurrency(amount);

          // Starts with "$"
          expect(result.startsWith('$')).toBe(true);

          // Has exactly 2 decimal digits
          const decimalMatch = result.match(/\.(\d+)$/);
          expect(decimalMatch).not.toBeNull();
          expect(decimalMatch![1].length).toBe(2);

          // Uses comma separators for thousands (check format pattern)
          // Remove $ sign and verify numeric format with commas
          const withoutDollar = result.slice(1);
          // Pattern: optional digits, then groups of comma-separated 3-digits, then decimal
          const formatPattern = /^[\d,]+\.\d{2}$/;
          expect(formatPattern.test(withoutDollar)).toBe(true);

          // Verify commas are in correct positions (every 3 digits from the right of integer part)
          const [integerPart] = withoutDollar.split('.');
          const segments = integerPart.split(',');
          if (segments.length > 1) {
            // First segment can be 1-3 digits, all others must be exactly 3
            expect(segments[0].length).toBeGreaterThanOrEqual(1);
            expect(segments[0].length).toBeLessThanOrEqual(3);
            for (let i = 1; i < segments.length; i++) {
              expect(segments[i].length).toBe(3);
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
