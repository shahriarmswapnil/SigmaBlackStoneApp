/**
 * Property-based tests for DataTable and FormBuilder rendering.
 * Feature: sigma-investor-allocation-mockup
 *
 * Tests Properties 2 and 3 from the design document.
 */
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { render, screen } from '@testing-library/react';
import { cleanup } from '@testing-library/react';
import DataTable from '@/components/shared/DataTable';
import FormBuilder from '@/components/shared/FormBuilder';
import { ColumnDef, FieldConfig } from '@/types/ui';

/**
 * Arbitrary generator for ColumnDef arrays.
 * Generates arrays of column definitions with random keys, labels, and sortable flags.
 */
const columnDefArb: fc.Arbitrary<ColumnDef[]> = fc.array(
  fc.record({
    key: fc.string({ minLength: 1, maxLength: 10 }).map((s) => s.replace(/[^a-zA-Z0-9]/g, 'a') || 'col'),
    label: fc.string({ minLength: 1, maxLength: 20 }).map((s) => s.replace(/[<>&"']/g, 'x') || 'Label'),
    sortable: fc.boolean(),
  }),
  { minLength: 1, maxLength: 10 }
).map((cols) => {
  // Ensure unique keys to avoid ambiguous rendering
  const seen = new Set<string>();
  return cols.map((col, i) => {
    let key = col.key;
    if (seen.has(key)) {
      key = `${key}${i}`;
    }
    seen.add(key);
    return { ...col, key };
  });
});

/**
 * Arbitrary generator for FieldConfig arrays.
 * Generates arrays of field configurations with random names, labels, types, and required flags.
 */
const fieldConfigArb: fc.Arbitrary<FieldConfig[]> = fc.array(
  fc.record({
    name: fc.string({ minLength: 1, maxLength: 10 }).map((s) => s.replace(/[^a-zA-Z0-9]/g, 'f') || 'field'),
    label: fc.string({ minLength: 1, maxLength: 20 }).map((s) => s.replace(/[<>&"']/g, 'x') || 'Field'),
    type: fc.constantFrom<FieldConfig['type']>('text', 'dropdown', 'datepicker', 'textarea'),
    required: fc.boolean(),
  }),
  { minLength: 1, maxLength: 8 }
).map((fields) => {
  // Ensure unique names to avoid ambiguous label-input associations
  const seen = new Set<string>();
  return fields.map((field, i) => {
    let name = field.name;
    if (seen.has(name)) {
      name = `${name}${i}`;
    }
    seen.add(name);
    return { ...field, name };
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 2: DataTable renders one header cell per column definition', () => {
  /**
   * Validates: Requirements 3.1
   *
   * For any valid array of column definitions, rendering a DataTable should produce
   * exactly one header cell per column, and each column marked as sortable should
   * contain a sort direction icon element.
   */
  it('should render exactly one th element per column and sort icons for sortable columns', () => {
    fc.assert(
      fc.property(columnDefArb, (columns) => {
        cleanup();
        const { container } = render(
          <DataTable columns={columns} data={[]} />
        );

        // Verify: number of th elements === columns.length
        const headerCells = container.querySelectorAll('th');
        expect(headerCells.length).toBe(columns.length);

        // Verify: each sortable column has a sort icon (aria-label "sort icon")
        const sortIcons = container.querySelectorAll('[aria-label="sort icon"]');
        const sortableCount = columns.filter((col) => col.sortable).length;
        expect(sortIcons.length).toBe(sortableCount);

        cleanup();
      }),
      { numRuns: 100 }
    );
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 3: FormBuilder renders all configured fields', () => {
  /**
   * Validates: Requirements 3.5
   *
   * For any valid array of field configurations, rendering a FormBuilder should produce
   * one labeled input element per field configuration and exactly one submit button.
   */
  it('should render one labeled input per field and exactly one submit button', () => {
    fc.assert(
      fc.property(fieldConfigArb, (fields) => {
        cleanup();
        const { container } = render(
          <FormBuilder
            fields={fields}
            onSubmit={() => {}}
            submitLabel="Submit"
          />
        );

        // Count all input elements (inputs + selects + textareas)
        const inputs = container.querySelectorAll('input');
        const selects = container.querySelectorAll('select');
        const textareas = container.querySelectorAll('textarea');
        const totalFields = inputs.length + selects.length + textareas.length;

        // Verify: number of form control elements === fields.length
        expect(totalFields).toBe(fields.length);

        // Verify: each field has a corresponding label
        const labels = container.querySelectorAll('label');
        expect(labels.length).toBe(fields.length);

        // Verify: exactly one submit button exists
        const submitButtons = container.querySelectorAll('button[type="submit"]');
        expect(submitButtons.length).toBe(1);

        cleanup();
      }),
      { numRuns: 100 }
    );
  });
});
