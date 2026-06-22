import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import WorkbookContainer from './WorkbookContainer';
import { AppStateProvider } from '@/state/AppStateContext';

function renderWithProvider() {
  return render(
    <AppStateProvider>
      <WorkbookContainer />
    </AppStateProvider>
  );
}

describe('WorkbookContainer', () => {
  it('renders with first workbook and first tab selected on initial load', () => {
    renderWithProvider();

    // Initial state: spv-setup workbook, add-new-spv tab
    // The AddNewSPVForm component renders a form with a submit button
    expect(screen.getByText('Submit for Approval')).toBeInTheDocument();
    expect(screen.getByLabelText(/SPV Name/)).toBeInTheDocument();
  });

  it('renders all tabs for the active workbook in the tab bar', () => {
    renderWithProvider();

    // spv-setup tabs
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(3);
    expect(tabs[0]).toHaveTextContent('Add New SPV Form');
    expect(tabs[1]).toHaveTextContent('Approve New SPV Setup Request');
    expect(tabs[2]).toHaveTextContent('View Existing SPV Details');
  });

  it('marks the active tab with aria-selected true', () => {
    renderWithProvider();

    const tabs = screen.getAllByRole('tab');
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(tabs[1]).toHaveAttribute('aria-selected', 'false');
    expect(tabs[2]).toHaveAttribute('aria-selected', 'false');
  });

  it('applies gold accent border to the active tab', () => {
    renderWithProvider();

    const tabs = screen.getAllByRole('tab');
    expect(tabs[0].className).toContain('border-[#C9A84C]');
    expect(tabs[1].className).not.toContain('border-[#C9A84C]');
  });

  it('switches active tab when a tab is clicked', () => {
    renderWithProvider();

    const tabs = screen.getAllByRole('tab');
    fireEvent.click(tabs[1]);

    // After clicking the second tab, it should become active
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true');
    expect(tabs[0]).toHaveAttribute('aria-selected', 'false');

    // Content heading updates
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent('Approve New SPV Setup Request');
  });

  it('updates content area heading when tab is switched', () => {
    renderWithProvider();

    fireEvent.click(screen.getAllByRole('tab')[2]);

    // ViewSPVDetails renders a DataTable with SPV data and filter controls
    expect(screen.getByLabelText('Search')).toBeInTheDocument();
    expect(screen.getByLabelText('Filter by Fund')).toBeInTheDocument();
  });
});
