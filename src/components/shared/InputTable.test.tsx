import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import InputTable, { EditableRow } from './InputTable';
import { ColumnDef } from '@/types/ui';

const columns: ColumnDef[] = [
  { key: 'investorName', label: 'Investor Name', format: 'text' },
  { key: 'allocationPercentage', label: 'Allocation %', format: 'percentage', editable: true },
  { key: 'allocatedAmount', label: 'Allocated Amount', format: 'currency' },
];

const data: EditableRow[] = [
  { id: 'inv-1', investorName: 'CalPERS', allocationPercentage: 25.5, allocatedAmount: 2550000 },
  { id: 'inv-2', investorName: 'GIC Singapore', allocationPercentage: 30.0, allocatedAmount: 3000000 },
];

describe('InputTable', () => {
  it('renders column headers', () => {
    const onChange = vi.fn();
    render(<InputTable columns={columns} data={data} onChange={onChange} />);

    expect(screen.getByText('Investor Name')).toBeInTheDocument();
    expect(screen.getByText('Allocation %')).toBeInTheDocument();
    expect(screen.getByText('Allocated Amount')).toBeInTheDocument();
  });

  it('renders non-editable cells with formatted values', () => {
    const onChange = vi.fn();
    render(<InputTable columns={columns} data={data} onChange={onChange} />);

    expect(screen.getByText('CalPERS')).toBeInTheDocument();
    expect(screen.getByText('GIC Singapore')).toBeInTheDocument();
    // Currency formatted
    expect(screen.getByText('$2,550,000.00')).toBeInTheDocument();
    expect(screen.getByText('$3,000,000.00')).toBeInTheDocument();
  });

  it('renders editable cells as inputs', () => {
    const onChange = vi.fn();
    render(<InputTable columns={columns} data={data} onChange={onChange} />);

    const inputs = screen.getAllByRole('spinbutton');
    expect(inputs).toHaveLength(2);
    expect(inputs[0]).toHaveValue(25.5);
    expect(inputs[1]).toHaveValue(30.0);
  });

  it('triggers onChange callback when value changes', () => {
    const onChange = vi.fn();
    render(<InputTable columns={columns} data={data} onChange={onChange} />);

    const inputs = screen.getAllByRole('spinbutton');
    fireEvent.change(inputs[0], { target: { value: '40' } });

    expect(onChange).toHaveBeenCalledWith('inv-1', 'allocationPercentage', 40);
  });

  it('clamps percentage above 100 to 100 on blur', () => {
    const onChange = vi.fn();
    render(<InputTable columns={columns} data={data} onChange={onChange} />);

    const inputs = screen.getAllByRole('spinbutton');
    // Focus first to enable editing state
    fireEvent.focus(inputs[0]);
    fireEvent.change(inputs[0], { target: { value: '150' } });
    fireEvent.blur(inputs[0]);

    // onChange is called with raw value on change, then clamped value on blur
    const calls = onChange.mock.calls;
    const lastCall = calls[calls.length - 1];
    expect(lastCall).toEqual(['inv-1', 'allocationPercentage', 100]);
  });

  it('clamps percentage below 0 to 0 on blur', () => {
    const onChange = vi.fn();
    render(<InputTable columns={columns} data={data} onChange={onChange} />);

    const inputs = screen.getAllByRole('spinbutton');
    // Focus first to enable editing state
    fireEvent.focus(inputs[0]);
    fireEvent.change(inputs[0], { target: { value: '-5' } });
    fireEvent.blur(inputs[0]);

    // Last call should be the clamped value
    const calls = onChange.mock.calls;
    const lastCall = calls[calls.length - 1];
    expect(lastCall).toEqual(['inv-1', 'allocationPercentage', 0]);
  });

  it('renders all cells as read-only with dimmed styling when disabled', () => {
    const onChange = vi.fn();
    const { container } = render(
      <InputTable columns={columns} data={data} onChange={onChange} disabled={true} />
    );

    const inputs = screen.getAllByRole('spinbutton');
    inputs.forEach((input) => {
      expect(input).toBeDisabled();
    });

    // Check dimmed styling on wrapper
    const wrapper = container.firstElementChild;
    expect(wrapper).toHaveClass('opacity-50');
  });

  it('applies highlighted border on focus for editable cells', () => {
    const onChange = vi.fn();
    render(<InputTable columns={columns} data={data} onChange={onChange} />);

    const inputs = screen.getAllByRole('spinbutton');
    fireEvent.focus(inputs[0]);

    // The parent td should have the gold border class
    const td = inputs[0].parentElement;
    expect(td).toHaveClass('border-citco-gold');
  });

  it('has text-editing cursor on editable input cells', () => {
    const onChange = vi.fn();
    render(<InputTable columns={columns} data={data} onChange={onChange} />);

    const inputs = screen.getAllByRole('spinbutton');
    expect(inputs[0]).toHaveClass('cursor-text');
  });
});
