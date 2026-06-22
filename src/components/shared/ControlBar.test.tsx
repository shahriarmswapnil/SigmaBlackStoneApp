import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ControlBar } from './ControlBar';
import { ControlConfig } from '@/types/ui';

describe('ControlBar', () => {
  const sampleControls: ControlConfig[] = [
    {
      type: 'dropdown',
      field: 'period',
      label: 'Period',
      options: [
        { value: '2024-01', label: 'January 2024' },
        { value: '2024-02', label: 'February 2024' },
      ],
      placeholder: 'Select period',
    },
    {
      type: 'datepicker',
      field: 'startDate',
      label: 'Start Date',
      placeholder: 'Select date',
    },
    {
      type: 'text',
      field: 'search',
      label: 'Search',
      placeholder: 'Search entities...',
    },
  ];

  it('renders all controls with labels', () => {
    render(
      <ControlBar controls={sampleControls} values={{}} onChange={() => {}} />
    );

    expect(screen.getByLabelText('Period')).toBeInTheDocument();
    expect(screen.getByLabelText('Start Date')).toBeInTheDocument();
    expect(screen.getByLabelText('Search')).toBeInTheDocument();
  });

  it('renders dropdown with options', () => {
    render(
      <ControlBar controls={sampleControls} values={{ period: '2024-01' }} onChange={() => {}} />
    );

    const dropdown = screen.getByLabelText('Period') as HTMLSelectElement;
    expect(dropdown.value).toBe('2024-01');
    expect(screen.getByText('January 2024')).toBeInTheDocument();
    expect(screen.getByText('February 2024')).toBeInTheDocument();
  });

  it('renders dropdown placeholder option', () => {
    render(
      <ControlBar controls={sampleControls} values={{}} onChange={() => {}} />
    );

    expect(screen.getByText('Select period')).toBeInTheDocument();
  });

  it('renders date picker input', () => {
    render(
      <ControlBar controls={sampleControls} values={{ startDate: '2024-03-15' }} onChange={() => {}} />
    );

    const dateInput = screen.getByLabelText('Start Date') as HTMLInputElement;
    expect(dateInput.type).toBe('date');
    expect(dateInput.value).toBe('2024-03-15');
  });

  it('renders text input with placeholder', () => {
    render(
      <ControlBar controls={sampleControls} values={{}} onChange={() => {}} />
    );

    const textInput = screen.getByLabelText('Search') as HTMLInputElement;
    expect(textInput.type).toBe('text');
    expect(textInput.placeholder).toBe('Search entities...');
  });

  it('calls onChange when dropdown value changes', () => {
    const onChange = vi.fn();
    render(
      <ControlBar controls={sampleControls} values={{}} onChange={onChange} />
    );

    fireEvent.change(screen.getByLabelText('Period'), { target: { value: '2024-02' } });
    expect(onChange).toHaveBeenCalledWith('period', '2024-02');
  });

  it('calls onChange when text input changes', () => {
    const onChange = vi.fn();
    render(
      <ControlBar controls={sampleControls} values={{}} onChange={onChange} />
    );

    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'test' } });
    expect(onChange).toHaveBeenCalledWith('search', 'test');
  });

  it('calls onChange when date picker changes', () => {
    const onChange = vi.fn();
    render(
      <ControlBar controls={sampleControls} values={{}} onChange={onChange} />
    );

    fireEvent.change(screen.getByLabelText('Start Date'), { target: { value: '2024-06-01' } });
    expect(onChange).toHaveBeenCalledWith('startDate', '2024-06-01');
  });

  it('disables all controls when disabled prop is true', () => {
    render(
      <ControlBar controls={sampleControls} values={{}} onChange={() => {}} disabled={true} />
    );

    expect(screen.getByLabelText('Period')).toBeDisabled();
    expect(screen.getByLabelText('Start Date')).toBeDisabled();
    expect(screen.getByLabelText('Search')).toBeDisabled();
  });

  it('applies opacity and pointer-events-none when disabled', () => {
    const { container } = render(
      <ControlBar controls={sampleControls} values={{}} onChange={() => {}} disabled={true} />
    );

    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('opacity-50');
    expect(wrapper.className).toContain('pointer-events-none');
  });

  it('does not apply disabled styling when enabled', () => {
    const { container } = render(
      <ControlBar controls={sampleControls} values={{}} onChange={() => {}} disabled={false} />
    );

    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).not.toContain('opacity-50');
    expect(wrapper.className).not.toContain('pointer-events-none');
  });

  it('renders in horizontal flex layout', () => {
    const { container } = render(
      <ControlBar controls={sampleControls} values={{}} onChange={() => {}} />
    );

    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('flex');
    expect(wrapper.className).toContain('gap-4');
  });

  it('renders empty when no controls provided', () => {
    const { container } = render(
      <ControlBar controls={[]} values={{}} onChange={() => {}} />
    );

    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.children.length).toBe(0);
  });
});
