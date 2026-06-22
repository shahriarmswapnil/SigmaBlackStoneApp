'use client';

/**
 * Investor Allocation Preparer View tab.
 * Displays investor allocations with filtering, summary totals, detail panel,
 * editable allocation percentages, validation, and workflow gating.
 *
 * Requirements: 9.5, 9.6, 9.7, 9.8, 9.9, 9.10, 9.11, 9.12, 9.13, 9.21, 10.3
 */

import { useState, useMemo, useCallback } from 'react';
import { useAppState } from '@/state/AppStateContext';
import { ControlBar } from '@/components/shared/ControlBar';
import DataTable from '@/components/shared/DataTable';
import InputTable, { EditableRow } from '@/components/shared/InputTable';
import DetailPanel from '@/components/shared/DetailPanel';
import { ControlConfig } from '@/types/ui';
import { Investor } from '@/types/index';
import { computeSummaryTotals } from '@/utils/workflow';
import { formatCurrency } from '@/utils/format';
import { validateAllocationTotal } from '@/utils/allocation';
import { funds } from '@/data/funds';
import { spvs } from '@/data/spvs';

export default function InvestorPreparerView() {
  const { state, dispatch } = useAppState();
  const { investors, allDealsCrystallized } = state;

  // Filter state
  const [filters, setFilters] = useState<Record<string, string>>({
    allocationPeriod: '2025-01',
    fund: '',
    spv: '',
    investorType: '',
  });

  // Selected investor row
  const [selectedRowIndex, setSelectedRowIndex] = useState<number | null>(null);

  // Gating: disabled when deals not all crystallized
  const isGated = !allDealsCrystallized;

  // ─── Controls ────────────────────────────────────────────────────────────

  const controls: ControlConfig[] = [
    {
      type: 'dropdown',
      field: 'allocationPeriod',
      label: 'Allocation Period',
      options: [
        { value: '2025-01', label: 'January 2025' },
        { value: '2025-02', label: 'February 2025' },
        { value: '2025-03', label: 'March 2025' },
        { value: '2024-12', label: 'December 2024' },
      ],
      placeholder: 'Select Period',
    },
    {
      type: 'dropdown',
      field: 'fund',
      label: 'Fund',
      options: [
        { value: '', label: 'All Funds' },
        ...funds.map((f) => ({ value: f.name, label: f.name })),
      ],
    },
    {
      type: 'dropdown',
      field: 'spv',
      label: 'SPV',
      options: [
        { value: '', label: 'All SPVs' },
        ...spvs.map((s) => ({ value: s.name, label: s.name })),
      ],
    },
    {
      type: 'dropdown',
      field: 'investorType',
      label: 'Investor Type',
      options: [
        { value: '', label: 'All Types' },
        { value: 'Pension Fund', label: 'Pension Fund' },
        { value: 'Sovereign Wealth Fund', label: 'Sovereign Wealth Fund' },
        { value: 'Endowment', label: 'Endowment' },
        { value: 'Insurance Company', label: 'Insurance Company' },
        { value: 'Family Office', label: 'Family Office' },
        { value: 'Fund of Funds', label: 'Fund of Funds' },
      ],
    },
  ];

  const handleFilterChange = (field: string, value: string) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setSelectedRowIndex(null);
  };

  // ─── Filtered Investors ──────────────────────────────────────────────────

  const filteredInvestors = useMemo(() => {
    return investors.filter((inv) => {
      // Filter by investor type
      if (filters.investorType && inv.type !== filters.investorType) return false;

      // Filter by fund: check if investor has allocations linked to SPVs of that fund
      if (filters.fund) {
        const fundSPVs = spvs
          .filter((s) => s.fundAssociation === filters.fund)
          .map((s) => s.name);
        const hasMatchingAllocation = inv.allocations.some((a) =>
          fundSPVs.includes(a.spvName)
        );
        if (!hasMatchingAllocation) return false;
      }

      // Filter by SPV: check if investor has allocation for that SPV
      if (filters.spv) {
        const hasMatchingSPV = inv.allocations.some(
          (a) => a.spvName === filters.spv
        );
        if (!hasMatchingSPV) return false;
      }

      return true;
    });
  }, [investors, filters]);

  // ─── Summary Section ─────────────────────────────────────────────────────

  const summary = useMemo(() => computeSummaryTotals(filteredInvestors), [filteredInvestors]);

  // ─── DataTable Columns ───────────────────────────────────────────────────

  const investorColumns = [
    { key: 'id', label: 'Investor ID', sortable: true },
    { key: 'name', label: 'Investor Name', sortable: true },
    { key: 'type', label: 'Investor Type', sortable: true },
    { key: 'totalCommitment', label: 'Total Commitment', sortable: true, format: 'currency' as const },
    { key: 'calledCapital', label: 'Called Capital', sortable: true, format: 'currency' as const },
    { key: 'remainingCommitment', label: 'Remaining Commitment', sortable: true, format: 'currency' as const },
    { key: 'ownershipPercentage', label: 'Ownership %', sortable: true, format: 'percentage' as const },
    { key: 'allocationStatus', label: 'Allocation Status', sortable: true },
  ];

  // ─── Selected Investor ───────────────────────────────────────────────────

  const selectedInvestor: Investor | null = useMemo(() => {
    if (selectedRowIndex === null || selectedRowIndex >= filteredInvestors.length) return null;
    return filteredInvestors[selectedRowIndex];
  }, [selectedRowIndex, filteredInvestors]);

  // ─── Allocation Validation ───────────────────────────────────────────────

  const allocationValidation = useMemo(() => {
    if (!selectedInvestor) return null;
    return validateAllocationTotal(
      selectedInvestor.allocations.map((a) => ({ percentage: a.allocationPercentage }))
    );
  }, [selectedInvestor]);

  // ─── InputTable Data ─────────────────────────────────────────────────────

  const inputTableColumns = [
    { key: 'spvName', label: 'SPV Name' },
    { key: 'dealName', label: 'Deal Name' },
    { key: 'allocationPercentage', label: 'Allocation %', editable: true, format: 'percentage' as const },
    { key: 'allocatedAmount', label: 'Allocated Amount', format: 'currency' as const },
    { key: 'status', label: 'Status' },
  ];

  const inputTableData: EditableRow[] = useMemo(() => {
    if (!selectedInvestor) return [];
    return selectedInvestor.allocations.map((a, index) => ({
      id: `${selectedInvestor.id}-alloc-${index}`,
      spvName: a.spvName,
      dealName: a.dealName,
      allocationPercentage: a.allocationPercentage,
      allocatedAmount: a.allocatedAmount,
      status: a.status,
      _index: index,
    }));
  }, [selectedInvestor]);

  // ─── Handlers ────────────────────────────────────────────────────────────

  const handleRowClick = useCallback((_row: Record<string, any>, index: number) => {
    setSelectedRowIndex(index);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedRowIndex(null);
  }, []);

  const handleAllocationChange = useCallback(
    (rowId: string, _field: string, value: number) => {
      if (!selectedInvestor || isGated) return;
      if (selectedInvestor.allocationStatus === 'Crystallized') return;

      // Extract the allocation index from the rowId
      const parts = rowId.split('-alloc-');
      const allocationIndex = parseInt(parts[1], 10);
      if (isNaN(allocationIndex)) return;

      dispatch({
        type: 'UPDATE_INVESTOR_ALLOCATION',
        payload: {
          investorId: selectedInvestor.id,
          allocationIndex,
          percentage: value,
        },
      });
    },
    [selectedInvestor, isGated, dispatch]
  );

  const handleSubmitForApproval = useCallback(() => {
    if (!selectedInvestor || isGated) return;
    if (selectedInvestor.allocationStatus !== 'Draft') return;

    // Check validation before submit
    const validation = validateAllocationTotal(
      selectedInvestor.allocations.map((a) => ({ percentage: a.allocationPercentage }))
    );
    if (!validation.valid && validation.total > 100) return;

    dispatch({
      type: 'SUBMIT_INVESTOR',
      payload: { investorId: selectedInvestor.id },
    });
  }, [selectedInvestor, isGated, dispatch]);

  // ─── Detail Panel Fields ─────────────────────────────────────────────────

  const detailFields = useMemo(() => {
    if (!selectedInvestor) return [];
    return [
      { label: 'Investor ID', value: selectedInvestor.id },
      { label: 'Investor Name', value: selectedInvestor.name },
      { label: 'Investor Type', value: selectedInvestor.type },
      { label: 'Total Commitment', value: selectedInvestor.totalCommitment, format: 'currency' as const },
      { label: 'Called Capital', value: selectedInvestor.calledCapital, format: 'currency' as const },
      { label: 'Remaining Commitment', value: selectedInvestor.remainingCommitment, format: 'currency' as const },
      { label: 'Ownership %', value: selectedInvestor.ownershipPercentage, format: 'percentage' as const },
      { label: 'Status', value: selectedInvestor.allocationStatus },
    ];
  }, [selectedInvestor]);

  // ─── Render ──────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Gating notice */}
      {isGated && (
        <div className="bg-amber-50 border border-amber-300 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <span className="text-amber-600 text-lg">⚠️</span>
            <p className="text-amber-800 font-medium">
              Investor allocation is gated. All deal allocations must be crystallized before investor allocations can be edited.
            </p>
          </div>
        </div>
      )}

      {/* Dependency notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-blue-800 text-sm">
          <strong>Note:</strong> Investor allocation is performed at the fund level after all deal allocations for the selected Allocation Period are crystallized.
        </p>
      </div>

      {/* Control Bar with 4 dropdowns */}
      <ControlBar
        controls={controls}
        values={filters}
        onChange={handleFilterChange}
        disabled={isGated}
      />

      {/* Summary Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SummaryCard label="Total Fund Size" value={formatCurrency(summary.totalFundSize)} />
        <SummaryCard label="Total Called Capital" value={formatCurrency(summary.totalCalledCapital)} />
        <SummaryCard label="Total Uncalled Capital" value={formatCurrency(summary.totalUncalledCapital)} />
        <SummaryCard label="Number of Investors" value={String(summary.numberOfInvestors)} />
      </div>

      {/* Main Content: DataTable + Detail Panel */}
      <div className="flex gap-4">
        {/* Investors DataTable */}
        <div className={`flex-1 ${isGated ? 'opacity-50 pointer-events-none' : ''}`}>
          <DataTable
            columns={investorColumns}
            data={filteredInvestors}
            onRowClick={handleRowClick}
            selectedRowIndex={selectedRowIndex ?? undefined}
          />
        </div>

        {/* Detail Panel with allocation breakdown */}
        {selectedInvestor && !isGated && (
          <DetailPanel
            title={`${selectedInvestor.name} — Allocation Breakdown`}
            fields={detailFields}
            onClose={handleCloseDetail}
          >
            {/* Allocation Breakdown Table (read-only view) */}
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Allocation Breakdown</h3>
              <DataTable
                columns={[
                  { key: 'spvName', label: 'SPV Name', sortable: false },
                  { key: 'dealName', label: 'Deal Name', sortable: false },
                  { key: 'allocationPercentage', label: 'Allocation %', format: 'percentage' },
                  { key: 'allocatedAmount', label: 'Allocated Amount', format: 'currency' },
                  { key: 'status', label: 'Status' },
                ]}
                data={selectedInvestor.allocations}
              />
            </div>

            {/* InputTable for adjusting allocation percentages */}
            {selectedInvestor.allocationStatus === 'Draft' && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Adjust Allocations</h3>
                <InputTable
                  columns={inputTableColumns}
                  data={inputTableData}
                  onChange={handleAllocationChange}
                  disabled={isGated || selectedInvestor.allocationStatus !== 'Draft'}
                />

                {/* Validation Warning */}
                {allocationValidation && !allocationValidation.valid && allocationValidation.total > 100 && (
                  <div className="mt-2 bg-red-50 border border-red-200 rounded p-2">
                    <p className="text-red-700 text-sm font-medium">
                      ⚠️ {allocationValidation.message}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Submit for Approval Button */}
            {selectedInvestor.allocationStatus === 'Draft' && (
              <button
                onClick={handleSubmitForApproval}
                disabled={
                  isGated ||
                  (allocationValidation !== null && !allocationValidation.valid && allocationValidation.total > 100)
                }
                className="w-full px-4 py-2 bg-citco-gold text-white font-medium rounded-md hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit for Approval
              </button>
            )}

            {/* Read-only indicator for non-Draft */}
            {selectedInvestor.allocationStatus === 'Crystallized' && (
              <div className="mt-2 bg-gray-100 border border-gray-300 rounded p-2 text-center">
                <p className="text-gray-600 text-sm font-medium">🔒 Allocation Crystallized — Read Only</p>
              </div>
            )}
          </DetailPanel>
        )}
      </div>
    </div>
  );
}

// ─── Summary Card Component ────────────────────────────────────────────────

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
      <dt className="text-sm text-gray-500 font-medium">{label}</dt>
      <dd className="text-lg font-semibold text-citco-text mt-1">{value}</dd>
    </div>
  );
}
