import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import DataTable from './DataTable';
import { ColumnDef } from '@/types/ui';

const sampleColumns: ColumnDef[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'amount', label: 'Amount', format: 'currency', sortable: false },
  { key: 'percentage', label: 'Ownership', format: 'percentage' },
  { key: 'date', label: 'Date', format: 'date', sortable: true },
  { key: 'status', label: 'Status' },
];

const sampleData = [
  { name: 'Entity A', amount: 1500000, percentage: 25.5, date: '2024-03-15', status: 'Active' },
  { name: 'Entity B', amount: 3000000, percentage: 50.0, date: '2024-06-01', status: 'Draft' },
  { name: 'Entity C', amount: 750000, percentage: 12.75, date: '2024-01-20', status: 'Overdue' },
];

describe('DataTable', () => {
  it('renders header row with correct column labels', () => {
    render(<DataTable columns={sampleColumns} data={sampleData} />);

    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Amount')).toBeInTheDocument();
    expect(screen.getByText('Ownership')).toBeInTheDocument();
    expect(screen.getByText('Date')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
  });

  it('renders sort icons only for sortable columns', () => {
    render(<DataTable columns={sampleColumns} data={sampleData} />);

    const sortIcons = screen.getAllByLabelText('sort icon');
    // Only 'Name' and 'Date' are sortable
    expect(sortIcons).toHaveLength(2);
  });

  it('renders data rows with correct formatted values', () => {
    render(<DataTable columns={sampleColumns} data={sampleData} />);

    // Text values
    expect(screen.getByText('Entity A')).toBeInTheDocument();
    expect(screen.getByText('Entity B')).toBeInTheDocument();

    // Currency formatted
    expect(screen.getByText('$1,500,000.00')).toBeInTheDocument();
    expect(screen.getByText('$3,000,000.00')).toBeInTheDocument();

    // Percentage formatted
    expect(screen.getByText('25.50%')).toBeInTheDocument();
    expect(screen.getByText('50.00%')).toBeInTheDocument();

    // Status text
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Draft')).toBeInTheDocument();
  });

  it('calls onRowClick with row data and index when a row is clicked', () => {
    const onRowClick = vi.fn();
    render(<DataTable columns={sampleColumns} data={sampleData} onRowClick={onRowClick} />);

    fireEvent.click(screen.getByText('Entity B'));
    expect(onRowClick).toHaveBeenCalledWith(sampleData[1], 1);
  });

  it('applies gold accent border to selected row', () => {
    const { container } = render(
      <DataTable columns={sampleColumns} data={sampleData} selectedRowIndex={1} />
    );

    const rows = container.querySelectorAll('tbody tr');
    expect(rows[1].className).toContain('border-l-citco-gold');
    expect(rows[0].className).toContain('border-l-transparent');
  });

  it('applies amber background for at-risk rows', () => {
    const rowHighlight = (row: Record<string, any>) =>
      row.status === 'Active' ? 'amber' as const : null;

    const { container } = render(
      <DataTable columns={sampleColumns} data={sampleData} rowHighlight={rowHighlight} />
    );

    const rows = container.querySelectorAll('tbody tr');
    expect(rows[0].className).toContain('bg-amber-100');
    expect(rows[1].className).not.toContain('bg-amber-100');
  });

  it('applies red background for overdue rows', () => {
    const rowHighlight = (row: Record<string, any>) =>
      row.status === 'Overdue' ? 'red' as const : null;

    const { container } = render(
      <DataTable columns={sampleColumns} data={sampleData} rowHighlight={rowHighlight} />
    );

    const rows = container.querySelectorAll('tbody tr');
    expect(rows[2].className).toContain('bg-red-100');
  });

  it('renders alternating row colors when no highlight is applied', () => {
    const { container } = render(
      <DataTable columns={sampleColumns} data={sampleData} />
    );

    const rows = container.querySelectorAll('tbody tr');
    expect(rows[0].className).toContain('bg-white');
    expect(rows[1].className).toContain('bg-gray-50');
    expect(rows[2].className).toContain('bg-white');
  });

  it('renders empty state when data is empty', () => {
    render(<DataTable columns={sampleColumns} data={[]} />);
    expect(screen.getByText('No data available')).toBeInTheDocument();
  });

  it('supports keyboard navigation for clickable rows', () => {
    const onRowClick = vi.fn();
    render(<DataTable columns={sampleColumns} data={sampleData} onRowClick={onRowClick} />);

    const row = screen.getByText('Entity A').closest('tr')!;
    fireEvent.keyDown(row, { key: 'Enter' });
    expect(onRowClick).toHaveBeenCalledWith(sampleData[0], 0);
  });

  it('renders correct number of header cells matching columns', () => {
    const { container } = render(
      <DataTable columns={sampleColumns} data={sampleData} />
    );

    const headerCells = container.querySelectorAll('thead th');
    expect(headerCells).toHaveLength(sampleColumns.length);
  });
});
