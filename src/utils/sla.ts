/**
 * SLA (Service Level Agreement) tracking utilities.
 * Calculates SLA status for blocker entities based on business-day
 * distance between a current date and the SLA deadline.
 */

/** SLA status classification */
export type SLAStatus = 'on-track' | 'at-risk' | 'overdue';

/**
 * Calculates the number of business days (Mon–Fri) between two dates.
 * Returns a negative count if end is before start.
 */
export function getBusinessDaysBetween(start: Date, end: Date): number {
  let count = 0;
  const current = new Date(start);

  if (end < start) {
    // Count business days from end to start, then negate
    const cursor = new Date(end);
    while (cursor < start) {
      cursor.setDate(cursor.getDate() + 1);
      const day = cursor.getDay();
      if (day !== 0 && day !== 6) count++;
    }
    return -count;
  }

  while (current < end) {
    current.setDate(current.getDate() + 1);
    const day = current.getDay();
    if (day !== 0 && day !== 6) count++;
  }
  return count;
}

/**
 * Determines the SLA status for a given deadline relative to a current date.
 * - "overdue": deadline has passed (negative business days remaining)
 * - "at-risk": deadline is within 3 business days
 * - "on-track": deadline is more than 3 business days away
 */
export function calculateSLAStatus(slaDeadline: string, currentDate: string): SLAStatus {
  const deadline = new Date(slaDeadline);
  const current = new Date(currentDate);
  const businessDaysRemaining = getBusinessDaysBetween(current, deadline);

  if (businessDaysRemaining < 0) return 'overdue';
  if (businessDaysRemaining <= 3) return 'at-risk';
  return 'on-track';
}
