/**
 * Filtering utilities for data tables and approver views.
 * Provides generic filtering by allocation status or arbitrary fields.
 */

/**
 * Filters items by their allocationStatus field.
 * Returns only items whose allocationStatus matches the given status string.
 */
export function filterByStatus<T extends { allocationStatus: string }>(
  items: T[],
  status: string
): T[] {
  return items.filter((item) => item.allocationStatus === status);
}

/**
 * Filters items by an arbitrary field using case-insensitive string comparison.
 * Converts both the field value and the target value to lowercase for matching.
 */
export function filterByField<T>(items: T[], field: keyof T, value: string): T[] {
  return items.filter(
    (item) => String(item[field]).toLowerCase() === value.toLowerCase()
  );
}
