/**
 * Allocation calculation utilities.
 * Used across Blocker, Deal, and Investor allocation workbooks for
 * recalculating amounts and validating percentage totals.
 */

/**
 * Rounds a numeric value to two decimal places.
 */
export function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Recalculates allocation amounts based on a total amount and percentage splits.
 * Each allocation's amount = roundToTwoDecimals(totalAmount × percentage / 100).
 */
export function recalculateAllocations(
  totalAmount: number,
  allocations: { id: string; percentage: number }[]
): { id: string; percentage: number; amount: number }[] {
  return allocations.map((a) => ({
    ...a,
    amount: roundToTwoDecimals(totalAmount * (a.percentage / 100)),
  }));
}

/**
 * Validates that allocation percentages sum to exactly 100.00%.
 * Returns valid: true if the rounded total is exactly 100, otherwise
 * returns valid: false with an over-allocation or under-allocation message.
 */
export function validateAllocationTotal(
  allocations: { percentage: number }[]
): { valid: boolean; total: number; message?: string } {
  const total = allocations.reduce((sum, a) => sum + a.percentage, 0);
  const roundedTotal = roundToTwoDecimals(total);
  if (roundedTotal > 100) {
    return {
      valid: false,
      total: roundedTotal,
      message: `Over-allocated by ${roundToTwoDecimals(roundedTotal - 100)}%`,
    };
  }
  if (roundedTotal < 100) {
    return {
      valid: false,
      total: roundedTotal,
      message: `Under-allocated by ${roundToTwoDecimals(100 - roundedTotal)}%`,
    };
  }
  return { valid: true, total: roundedTotal };
}
