import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import DetailPanel from './DetailPanel';
import { ActionButton, DetailField } from '@/types/ui';

describe('DetailPanel', () => {
  const mockOnClose = vi.fn();

  const sampleFields: DetailField[] = [
    { label: 'SPV Name', value: 'BREP SPV 1 LLC' },
    { label: 'Commitment', value: 5000000, format: 'currency' },
    { label: 'Ownership', value: 25.5, format: 'percentage' },
    { label: 'Formation Date', value: '2024-01-15', format: 'date' },
  ];

  beforeEach(() => {
    mockOnClose.mockClear();
  });

  it('renders title and close button', () => {
    render(
      <DetailPanel title="SPV Details" fields={[]} onClose={mockOnClose} />
    );
    expect(screen.getByText('SPV Details')).toBeInTheDocument();
    expect(screen.getByLabelText('Close detail panel')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    render(
      <DetailPanel title="Test" fields={[]} onClose={mockOnClose} />
    );
    fireEvent.click(screen.getByLabelText('Close detail panel'));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('renders field labels and values', () => {
    render(
      <DetailPanel title="Details" fields={sampleFields} onClose={mockOnClose} />
    );
    expect(screen.getByText('SPV Name')).toBeInTheDocument();
    expect(screen.getByText('BREP SPV 1 LLC')).toBeInTheDocument();
  });

  it('formats currency values correctly', () => {
    render(
      <DetailPanel title="Details" fields={sampleFields} onClose={mockOnClose} />
    );
    expect(screen.getByText('$5,000,000.00')).toBeInTheDocument();
  });

  it('formats percentage values correctly', () => {
    render(
      <DetailPanel title="Details" fields={sampleFields} onClose={mockOnClose} />
    );
    expect(screen.getByText('25.50%')).toBeInTheDocument();
  });

  it('formats date values correctly', () => {
    render(
      <DetailPanel title="Details" fields={sampleFields} onClose={mockOnClose} />
    );
    // The date '2024-01-15' is formatted using toLocaleDateString
    const dateField = screen.getByText('Formation Date').nextElementSibling;
    expect(dateField).toBeInTheDocument();
    // Verify it contains a formatted date (month name pattern)
    expect(dateField?.textContent).toMatch(/Jan \d+, 2024/);
  });

  it('renders action buttons with correct labels', () => {
    const actions: ActionButton[] = [
      { label: 'Approve', variant: 'primary', onClick: vi.fn() },
      { label: 'Reject', variant: 'danger', onClick: vi.fn() },
    ];
    render(
      <DetailPanel title="Review" fields={[]} actions={actions} onClose={mockOnClose} />
    );
    expect(screen.getByText('Approve')).toBeInTheDocument();
    expect(screen.getByText('Reject')).toBeInTheDocument();
  });

  it('calls action onClick when button is clicked (no comment required)', () => {
    const onApprove = vi.fn();
    const actions: ActionButton[] = [
      { label: 'Approve', variant: 'primary', onClick: onApprove },
    ];
    render(
      <DetailPanel title="Review" fields={[]} actions={actions} onClose={mockOnClose} />
    );
    fireEvent.click(screen.getByText('Approve'));
    expect(onApprove).toHaveBeenCalledTimes(1);
  });

  it('shows comment field when action with requiresComment is clicked', () => {
    const onReject = vi.fn();
    const actions: ActionButton[] = [
      { label: 'Reject', variant: 'danger', onClick: onReject, requiresComment: true },
    ];
    render(
      <DetailPanel title="Review" fields={[]} actions={actions} onClose={mockOnClose} />
    );
    fireEvent.click(screen.getByText('Reject'));
    expect(screen.getByPlaceholderText('Enter your comment...')).toBeInTheDocument();
    expect(screen.getByText('Confirm')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  it('disables confirm button when comment is empty', () => {
    const onReject = vi.fn();
    const actions: ActionButton[] = [
      { label: 'Reject', variant: 'danger', onClick: onReject, requiresComment: true },
    ];
    render(
      <DetailPanel title="Review" fields={[]} actions={actions} onClose={mockOnClose} />
    );
    fireEvent.click(screen.getByText('Reject'));
    const confirmBtn = screen.getByText('Confirm');
    expect(confirmBtn).toBeDisabled();
  });

  it('enables confirm button when comment is non-empty and calls onClick', () => {
    const onReject = vi.fn();
    const actions: ActionButton[] = [
      { label: 'Reject', variant: 'danger', onClick: onReject, requiresComment: true },
    ];
    render(
      <DetailPanel title="Review" fields={[]} actions={actions} onClose={mockOnClose} />
    );
    fireEvent.click(screen.getByText('Reject'));
    const textarea = screen.getByPlaceholderText('Enter your comment...');
    fireEvent.change(textarea, { target: { value: 'Needs corrections' } });
    const confirmBtn = screen.getByText('Confirm');
    expect(confirmBtn).not.toBeDisabled();
    fireEvent.click(confirmBtn);
    expect(onReject).toHaveBeenCalledTimes(1);
  });

  it('hides comment field when cancel is clicked', () => {
    const onReject = vi.fn();
    const actions: ActionButton[] = [
      { label: 'Reject', variant: 'danger', onClick: onReject, requiresComment: true },
    ];
    render(
      <DetailPanel title="Review" fields={[]} actions={actions} onClose={mockOnClose} />
    );
    fireEvent.click(screen.getByText('Reject'));
    expect(screen.getByPlaceholderText('Enter your comment...')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Cancel'));
    expect(screen.queryByPlaceholderText('Enter your comment...')).not.toBeInTheDocument();
  });

  it('renders children content', () => {
    render(
      <DetailPanel title="Details" fields={[]} onClose={mockOnClose}>
        <div data-testid="child-content">Extra content</div>
      </DetailPanel>
    );
    expect(screen.getByTestId('child-content')).toBeInTheDocument();
  });
});
