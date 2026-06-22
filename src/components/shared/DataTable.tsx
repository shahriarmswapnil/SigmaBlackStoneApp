'use client';

import { ColumnDef } from '@/types/ui';
import { formatCurrency } from '@/utils/format';

export interface DataTableProps {
  columns: ColumnDef[];
  data: Record<string, any>[];
  onRowClick?: (row: Record<string, any>, index: number) => void;
  selectedRowIndex?: number;
  rowHighlight?: (row: Record<string, any>) => 'amber' | 'red' | 'green' | null;
}

/**
 * Formats a cell value based on the column format type.
 */
function formatCellValue(value: any, format?: ColumnDef['format']): string {
  if (value == null) return '';

  switch (format) {
    case 'currency':
      return formatCurrency(Number(value));
    case 'percentage':
      return `${Number(value).toFixed(2)}%`;
    case 'date':
      return new Date(value).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    case 'text':
    default:
      return String(value);
  }
}

/**
 * DataTable — Read-only tabular display component.
 *
 * Renders a styled data table with:
 * - Header row with column labels and visual sort direction icons
 * - Data rows with column-aligned, formatted values
 * - Row selection highlighting with gold accent border
 * - Conditional row background colors (amber for at-risk, red for overdue SLA)
 * - Alternating row colors for readability
 * - Distinct header row background and column borders
 */
export default function DataTable({
  columns,
  data,
  onRowClick,
  selectedRowIndex,
  rowHighlight,
}: DataTableProps) {
  return (
    <div className="w-full overflow-x-auto border border-gray-200 rounded-lg">
      <table className="w-full border-collapse text-body">
        <thead>
          <tr className="bg-citco-navy text-citco-white">
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-left font-semibold text-sm border-r border-citco-navy/30 last:border-r-0 whitespace-nowrap"
              >
                <span className="flex items-center gap-1">
                  {col.label}
                  {col.sortable && (
                    <span className="text-citco-gold text-xs ml-1" aria-label="sort icon">
                      ▲▼
                    </span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-8 text-center text-gray-500 italic"
              >
                No data available
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => {
              const highlight = rowHighlight ? rowHighlight(row) : null;
              const isSelected = selectedRowIndex === rowIndex;

              let rowBgClass = rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50';
              if (highlight === 'amber') {
                rowBgClass = 'bg-amber-100';
              } else if (highlight === 'red') {
                rowBgClass = 'bg-red-100';
              } else if (highlight === 'green') {
                rowBgClass = 'bg-green-100';
              }

              const selectedClass = isSelected
                ? 'border-l-4 border-l-citco-gold'
                : 'border-l-4 border-l-transparent';

              const cursorClass = onRowClick ? 'cursor-pointer hover:bg-citco-gold/10' : '';

              return (
                <tr
                  key={rowIndex}
                  className={`${rowBgClass} ${selectedClass} ${cursorClass} transition-colors`}
                  onClick={() => onRowClick?.(row, rowIndex)}
                  role={onRowClick ? 'button' : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (onRowClick && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onRowClick(row, rowIndex);
                    }
                  }}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3 text-sm border-r border-gray-200 last:border-r-0 ${
                        col.format === 'currency' || col.format === 'percentage'
                          ? 'text-right'
                          : 'text-left'
                      }`}
                    >
                      {formatCellValue(row[col.key], col.format)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
