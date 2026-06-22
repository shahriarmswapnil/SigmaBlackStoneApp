/**
 * Formatting utilities for currency and number display.
 */

/**
 * Formats a numeric amount as US dollar currency.
 * Uses Intl.NumberFormat for locale-aware formatting with
 * exactly 2 decimal places.
 *
 * Example: formatCurrency(1234567.89) → "$1,234,567.89"
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
