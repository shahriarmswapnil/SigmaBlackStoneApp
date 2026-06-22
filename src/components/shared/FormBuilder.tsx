'use client';

import { useState } from 'react';
import { FieldConfig } from '@/types/ui';

export interface FormBuilderProps {
  fields: FieldConfig[];
  onSubmit: (values: Record<string, string>) => void;
  submitLabel: string;
}

/**
 * FormBuilder renders a structured form with labeled fields, validation,
 * and a submit button. Supports text, dropdown, datepicker, and textarea fields
 * with required field indicators and inline error messages.
 */
export default function FormBuilder({ fields, onSubmit, submitLabel }: FormBuilderProps) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const field of fields) {
      initial[field.name] = '';
    }
    return initial;
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    const newErrors: Record<string, string> = {};
    for (const field of fields) {
      if (field.required && !values[field.name]?.trim()) {
        newErrors[field.name] = `${field.label} is required`;
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onSubmit(values);
  };

  const renderField = (field: FieldConfig) => {
    const hasError = !!errors[field.name];

    switch (field.type) {
      case 'text':
        return (
          <input
            type="text"
            id={field.name}
            name={field.name}
            value={values[field.name] || ''}
            onChange={(e) => handleChange(field.name, e.target.value)}
            maxLength={field.maxLength}
            className={`w-full px-3 py-2 border rounded-md text-body text-citco-text focus:outline-none focus:ring-2 focus:ring-citco-gold ${
              hasError ? 'border-red-500' : 'border-gray-300'
            }`}
            aria-invalid={hasError}
            aria-describedby={hasError ? `${field.name}-error` : undefined}
          />
        );

      case 'dropdown':
        return (
          <select
            id={field.name}
            name={field.name}
            value={values[field.name] || ''}
            onChange={(e) => handleChange(field.name, e.target.value)}
            className={`w-full px-3 py-2 border rounded-md text-body text-citco-text focus:outline-none focus:ring-2 focus:ring-citco-gold ${
              hasError ? 'border-red-500' : 'border-gray-300'
            }`}
            aria-invalid={hasError}
            aria-describedby={hasError ? `${field.name}-error` : undefined}
          >
            <option value="">Select {field.label}</option>
            {field.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      case 'datepicker':
        return (
          <input
            type="date"
            id={field.name}
            name={field.name}
            value={values[field.name] || ''}
            onChange={(e) => handleChange(field.name, e.target.value)}
            className={`w-full px-3 py-2 border rounded-md text-body text-citco-text focus:outline-none focus:ring-2 focus:ring-citco-gold ${
              hasError ? 'border-red-500' : 'border-gray-300'
            }`}
            aria-invalid={hasError}
            aria-describedby={hasError ? `${field.name}-error` : undefined}
          />
        );

      case 'textarea':
        return (
          <div>
            <textarea
              id={field.name}
              name={field.name}
              value={values[field.name] || ''}
              onChange={(e) => handleChange(field.name, e.target.value)}
              maxLength={field.maxLength}
              rows={4}
              className={`w-full px-3 py-2 border rounded-md text-body text-citco-text focus:outline-none focus:ring-2 focus:ring-citco-gold resize-vertical ${
                hasError ? 'border-red-500' : 'border-gray-300'
              }`}
              aria-invalid={hasError}
              aria-describedby={hasError ? `${field.name}-error` : undefined}
            />
            {field.maxLength && (
              <p className="mt-1 text-xs text-gray-500 text-right">
                {(values[field.name] || '').length}/{field.maxLength}
              </p>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl" noValidate>
      {fields.map((field) => (
        <div key={field.name} className="space-y-1">
          <label
            htmlFor={field.name}
            className="block text-sm font-medium text-citco-text"
          >
            {field.label}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          {renderField(field)}
          {errors[field.name] && (
            <p
              id={`${field.name}-error`}
              className="text-sm text-red-500 mt-1"
              role="alert"
            >
              {errors[field.name]}
            </p>
          )}
        </div>
      ))}

      <div className="pt-4">
        <button
          type="submit"
          className="px-6 py-2 bg-citco-gold text-citco-navy font-semibold rounded-md hover:opacity-90 transition-opacity"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
