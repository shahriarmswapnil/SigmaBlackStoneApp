'use client';

import { ControlConfig } from '@/types/ui';

export interface ControlBarProps {
  controls: ControlConfig[];
  values: Record<string, any>;
  onChange: (field: string, value: string) => void;
  disabled?: boolean;
}

/**
 * ControlBar renders a horizontal toolbar of filter/control elements
 * (dropdowns, date pickers, text inputs) positioned above main content.
 * Supports a disabled state that visually dims and disables all controls.
 */
export function ControlBar({ controls, values, onChange, disabled = false }: ControlBarProps) {
  return (
    <div
      className={`flex flex-wrap items-end gap-4 p-4 bg-gray-50 border-b border-gray-200 ${
        disabled ? 'opacity-50 pointer-events-none' : ''
      }`}
      aria-disabled={disabled}
    >
      {controls.map((control) => (
        <div key={control.field} className="flex flex-col gap-1">
          <label
            htmlFor={`control-${control.field}`}
            className="text-sm font-medium text-gray-700"
          >
            {control.label}
          </label>
          {renderControl(control, values[control.field] ?? '', onChange, disabled)}
        </div>
      ))}
    </div>
  );
}

function renderControl(
  control: ControlConfig,
  value: string,
  onChange: (field: string, value: string) => void,
  disabled: boolean
) {
  const id = `control-${control.field}`;

  switch (control.type) {
    case 'dropdown':
      return (
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(control.field, e.target.value)}
          disabled={disabled}
          className="px-3 py-2 border border-gray-300 rounded-md bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#C9A84C] focus:border-[#C9A84C] disabled:bg-gray-100 disabled:cursor-not-allowed"
        >
          {control.placeholder && (
            <option value="">{control.placeholder}</option>
          )}
          {control.options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      );

    case 'datepicker':
      return (
        <input
          id={id}
          type="date"
          value={value}
          onChange={(e) => onChange(control.field, e.target.value)}
          disabled={disabled}
          placeholder={control.placeholder}
          className="px-3 py-2 border border-gray-300 rounded-md bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#C9A84C] focus:border-[#C9A84C] disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
      );

    case 'text':
      return (
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(control.field, e.target.value)}
          disabled={disabled}
          placeholder={control.placeholder}
          className="px-3 py-2 border border-gray-300 rounded-md bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#C9A84C] focus:border-[#C9A84C] disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
      );

    default:
      return null;
  }
}

export default ControlBar;
