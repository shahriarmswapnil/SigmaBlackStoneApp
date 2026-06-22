import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import FormBuilder from './FormBuilder';
import { FieldConfig } from '@/types/ui';

const sampleFields: FieldConfig[] = [
  { name: 'spvName', label: 'SPV Name', type: 'text', required: true, maxLength: 100 },
  {
    name: 'spvType',
    label: 'SPV Type',
    type: 'dropdown',
    required: true,
    options: [
      { value: 'holding', label: 'Holding Company' },
      { value: 'blocker', label: 'Blocker Entity' },
    ],
  },
  { name: 'formationDate', label: 'Formation Date', type: 'datepicker', required: true },
  { name: 'description', label: 'Purpose Description', type: 'textarea', maxLength: 500 },
];

describe('FormBuilder', () => {
  it('renders all fields with labels', () => {
    render(<FormBuilder fields={sampleFields} onSubmit={() => {}} submitLabel="Submit" />);

    expect(screen.getByLabelText(/SPV Name/)).toBeInTheDocument();
    expect(screen.getByLabelText(/SPV Type/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Formation Date/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Purpose Description/)).toBeInTheDocument();
  });

  it('renders submit button with provided label', () => {
    render(
      <FormBuilder fields={sampleFields} onSubmit={() => {}} submitLabel="Submit for Approval" />
    );

    expect(screen.getByRole('button', { name: 'Submit for Approval' })).toBeInTheDocument();
  });

  it('shows asterisk for required fields', () => {
    render(<FormBuilder fields={sampleFields} onSubmit={() => {}} submitLabel="Submit" />);

    const spvNameLabel = screen.getByText('SPV Name').closest('label');
    expect(spvNameLabel).toHaveTextContent('*');

    const descriptionLabel = screen.getByText('Purpose Description').closest('label');
    expect(descriptionLabel).not.toHaveTextContent('*');
  });

  it('shows inline error messages when required fields are empty on submit', () => {
    render(<FormBuilder fields={sampleFields} onSubmit={() => {}} submitLabel="Submit" />);

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(screen.getByText('SPV Name is required')).toBeInTheDocument();
    expect(screen.getByText('SPV Type is required')).toBeInTheDocument();
    expect(screen.getByText('Formation Date is required')).toBeInTheDocument();
    // Description is not required, so no error
    expect(screen.queryByText('Purpose Description is required')).not.toBeInTheDocument();
  });

  it('calls onSubmit with values when all required fields are filled', () => {
    const onSubmit = vi.fn();
    render(<FormBuilder fields={sampleFields} onSubmit={onSubmit} submitLabel="Submit" />);

    fireEvent.change(screen.getByLabelText(/SPV Name/), { target: { value: 'Test SPV' } });
    fireEvent.change(screen.getByLabelText(/SPV Type/), { target: { value: 'holding' } });
    fireEvent.change(screen.getByLabelText(/Formation Date/), {
      target: { value: '2024-01-15' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(onSubmit).toHaveBeenCalledWith({
      spvName: 'Test SPV',
      spvType: 'holding',
      formationDate: '2024-01-15',
      description: '',
    });
  });

  it('does not call onSubmit when validation fails', () => {
    const onSubmit = vi.fn();
    render(<FormBuilder fields={sampleFields} onSubmit={onSubmit} submitLabel="Submit" />);

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('clears error when user starts typing in a field', () => {
    render(<FormBuilder fields={sampleFields} onSubmit={() => {}} submitLabel="Submit" />);

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.getByText('SPV Name is required')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/SPV Name/), { target: { value: 'A' } });
    expect(screen.queryByText('SPV Name is required')).not.toBeInTheDocument();
  });

  it('sets maxLength attribute on text inputs', () => {
    render(<FormBuilder fields={sampleFields} onSubmit={() => {}} submitLabel="Submit" />);

    const spvNameInput = screen.getByLabelText(/SPV Name/);
    expect(spvNameInput).toHaveAttribute('maxLength', '100');
  });

  it('sets maxLength attribute on textarea and shows character counter', () => {
    render(<FormBuilder fields={sampleFields} onSubmit={() => {}} submitLabel="Submit" />);

    const textarea = screen.getByLabelText(/Purpose Description/);
    expect(textarea).toHaveAttribute('maxLength', '500');
    expect(screen.getByText('0/500')).toBeInTheDocument();
  });

  it('updates character counter as user types in textarea', () => {
    render(<FormBuilder fields={sampleFields} onSubmit={() => {}} submitLabel="Submit" />);

    const textarea = screen.getByLabelText(/Purpose Description/);
    fireEvent.change(textarea, { target: { value: 'Hello' } });

    expect(screen.getByText('5/500')).toBeInTheDocument();
  });

  it('renders dropdown options correctly', () => {
    render(<FormBuilder fields={sampleFields} onSubmit={() => {}} submitLabel="Submit" />);

    const select = screen.getByLabelText(/SPV Type/);
    expect(select).toBeInTheDocument();

    const options = select.querySelectorAll('option');
    // Default placeholder + 2 options
    expect(options).toHaveLength(3);
    expect(options[1]).toHaveTextContent('Holding Company');
    expect(options[2]).toHaveTextContent('Blocker Entity');
  });

  it('renders date input for datepicker type', () => {
    render(<FormBuilder fields={sampleFields} onSubmit={() => {}} submitLabel="Submit" />);

    const dateInput = screen.getByLabelText(/Formation Date/);
    expect(dateInput).toHaveAttribute('type', 'date');
  });
});
