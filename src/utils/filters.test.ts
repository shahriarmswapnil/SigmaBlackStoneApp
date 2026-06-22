import { describe, it, expect } from 'vitest';
import { filterByStatus, filterByField } from './filters';

describe('filterByStatus', () => {
  const items = [
    { id: '1', allocationStatus: 'Draft' },
    { id: '2', allocationStatus: 'Submitted' },
    { id: '3', allocationStatus: 'Approved' },
    { id: '4', allocationStatus: 'Submitted' },
    { id: '5', allocationStatus: 'Crystallized' },
  ];

  it('returns only items matching the given status', () => {
    const result = filterByStatus(items, 'Submitted');
    expect(result).toHaveLength(2);
    expect(result.every((item) => item.allocationStatus === 'Submitted')).toBe(true);
  });

  it('returns empty array if no items match', () => {
    const result = filterByStatus(items, 'Unknown');
    expect(result).toEqual([]);
  });

  it('returns all items if all match', () => {
    const allDraft = [
      { id: '1', allocationStatus: 'Draft' },
      { id: '2', allocationStatus: 'Draft' },
    ];
    expect(filterByStatus(allDraft, 'Draft')).toHaveLength(2);
  });

  it('handles empty array input', () => {
    expect(filterByStatus([], 'Draft')).toEqual([]);
  });
});

describe('filterByField', () => {
  const items = [
    { id: '1', name: 'Alpha', jurisdiction: 'Delaware' },
    { id: '2', name: 'Beta', jurisdiction: 'Cayman Islands' },
    { id: '3', name: 'Gamma', jurisdiction: 'delaware' },
  ];

  it('filters by field with case-insensitive matching', () => {
    const result = filterByField(items, 'jurisdiction', 'Delaware');
    expect(result).toHaveLength(2);
  });

  it('returns empty array when no match exists', () => {
    const result = filterByField(items, 'jurisdiction', 'Luxembourg');
    expect(result).toEqual([]);
  });

  it('handles empty items array', () => {
    expect(filterByField([], 'name', 'test')).toEqual([]);
  });
});
