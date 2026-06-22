'use client';

import { useState, useCallback } from 'react';
import { ColumnDef } from '@/types/ui';
import { formatCurrency } from '@/utils/format';

export interface EditableRow {
  id: string;
  [key: string]: any;
}

export interface InputTableProps {
  columns: ColumnDef[];
  data: EditableRow[];
  onChange: (rowId: string, field: string, value: number) => void;
  disabled?: boolean;
}

/**
 * InputTable — Editable tabular display for allocation percentages.
 * Differentiates from DataTable with visible cell borders, text-editing cursor on hover,
 * highlighted border on focus for editable cells.
 * Percentage fields are constrained to 0.00–100.00, clamped on blur.
 * Supports a disabled prop to render all cells as read-only with dimmed styling.
 */
export default function InputTable({ columns, data, onChange, disabled = false }: InputTableProps) {
  const [focusedCell, setFocusedCell] = useState<{ rowId: string; key: string } | null>(null);
  const [editingValues, setEditingValues] = useState<Record<string, string>>({});

  const getCellKey = (rowId: string, colKey: string) => `${rowId}:${colKey}`;

  const handleFocus = useCallback((rowId: string, key: string, currentValue: any) => {
    setFocusedCell({ rowId, key });
    setEditingValues((prev) => ({
      ...prev,
      [getCellKey(rowId, key)]: String(currentValue ?? ''),
    }));
  }, []);

  const handleBlur = useCallback((rowId: string, key: string, column: ColumnDef) => {
    setFocusedCell(null);
    const cellKey = getCellKey(rowId, key);
    const rawValue = editingValues[cellKey] ?? '';

    if (column.format === 'percentage') {
      let numValue = parseFloat(rawValue);
      if (isNaN(numValue)) {
        numValue = 0;
      }
      // Clamp percentage to 0.00–100.00
      numValue = Math.min(100, Math.max(0, numValue));
      // Round to two decimal places
      numValue = Math.round(numValue * 100) / 100;
      onChange(rowId, key, numValue);
    }

    // Clean up editing state
    setEditingValues((prev) => {
      const next = { ...prev };
      delete next[cellKey];
      return next;
    });
  }, [editingValues, onChange]);

  const handleChange = useCallback((rowId: string, key: string, rawValue: string, column: ColumnDef) => {
    const cellKey = getCellKey(rowId, key);
    setEditingValues((prev) => ({ ...prev, [cellKey]: rawValue }));

    const numValue = parseFloat(rawValue);
    if (!isNaN(numValue)) {
      onChange(rowId, key, numValue);
    }
  }, [onChange]);

  const formatCellValue = (value: any, column: ColumnDef): string => {
    if (value == null) return '';
    if (column.format === 'currency') return formatCurrency(value);
    if (column.format === 'percentage') return `${value}`;
    if (column.format === 'date') return value;
    return String(value);
  };

  const isFocused = (rowId: string, key: string) =>
    focusedCell?.rowId === rowId && focusedCell?.key === key;

  const getInputValue = (rowId: string, key: string, originalValue: any): string => {
    const cellKey = getCellKey(rowId, key);
    if (cellKey in editingValues) {
      return editingValues[cellKey];
    }
    return String(originalValue ?? '');
  };

  return (
    <div className={`overflow-x-auto ${disabled ? 'opacity-50' : ''}`}>
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-100 border-b-2 border-gray-300">
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-3 py-2 text-left text-sm font-semibold text-citco-text border border-gray-300"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.id} className="hover:bg-gray-50">
              {columns.map((col) => {
                const isEditable = col.editable === true;
                const cellFocused = isFocused(row.id, col.key);

                if (isEditable) {
                  return (
                    <td
                      key={col.key}
                      className={`px-1 py-1 border ${
                        cellFocused
                          ? 'border-2 border-citco-gold'
                          : 'border border-gray-400'
                      }`}
                    >
                      <input
                        type="number"
                        min={col.format === 'percentage' ? 0 : undefined}
                        max={col.format === 'percentage' ? 100 : undefined}
                        step={col.format === 'percentage' ? 0.01 : undefined}
                        value={getInputValue(row.id, col.key, row[col.key])}
                        onChange={(e) =>
                          handleChange(row.id, col.key, e.target.value, col)
                        }
                        onBlur={() => handleBlur(row.id, col.key, col)}
                        onFocus={() => handleFocus(row.id, col.key, row[col.key])}
                        className="w-full px-2 py-1 text-sm text-citco-text bg-white cursor-text outline-none focus:ring-0"
                        disabled={disabled}
                        aria-label={`${col.label} for ${row.id}`}
                      />
                    </td>
                  );
                }

                // Non-editable cell (read-only display)
                return (
                  <td
                    key={col.key}
                    className="px-3 py-2 text-sm text-citco-text border border-gray-300"
                  >
                    {formatCellValue(row[col.key], col)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
