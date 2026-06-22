'use client';

/**
 * Deal Allocation (Preparer View) tab.
 *
 * Displays deals with allocation percentages and allows preparers to adjust
 * entity allocation percentages for deals in "Draft" status.
 *
 * Features:
 * - ControlBar with Allocation Period and Fund dropdowns
 * - DataTable listing deals with allocation status
 * - Allocation breakdown on row select
 * - InputTable for adjusting percentages (Draft only)
 * - Recalculation of allocated amounts in USD
 * - Validation warning when percentages don't sum to 100%
 * - Submit for Approval button (disabled for non-Draft)
 * - Persistent notice about blocker crystallization dependency
 * - Gating: disabled/dimmed when blockers not all crystallized
 *
 * Requirements: 8.5, 8.6, 8.7, 8.8, 8.9, 8.10, 8.11, 8.12, 8.13, 8.21, 10.2
 */

import React, { useState, useMemo } from 'react';
import { useAppState } from '@/state/AppStateContext';
import { ControlBar } from '@/components/shared/ControlBar';
import DataTable from '@/components/shared/DataTable';
import InputTable, { EditableRow } from '@/components/shared/InputTable';
import { ColumnDef, ControlConfig } from '@/types/ui';
import { validateAllocationTotal } from '@/utils/allocation';
import { formatCurrency } from '@/utils/format';
import { funds } from '@/data/funds';

export default function DealPreparerView() {
  const { state, dispatch } = useAppState();
  const [selectedDealIndex, setSelectedDealIndex] = useState<number | null>(null);

  // Gating: check if all 42 blockers are crystallized
  const isGated = state.blockersCrystallizedCount < 42;

  // ─── Control Bar ─────────────────────────────────────────────────────────
  const [controlValues, setControlValues] = useState<Record<string, string>>({
    period: state.selectedPeriod,
    fund: '',
  });

  const controls: ControlConfig[] = [
    {
      type: 'dropdown',
      field: 'period',
      label: 'Allocation Period',
      placeholder: 'Select Period',
      options: [
        { value: '2025-01', label: 'January 2025' },
        { value: '2025-02', label: 'February 2025' },
        { value: '2024-12', label: 'December 2024' },
        { value: '2024-11', label: 'November 2024' },
      ],
    },
    {
      type: 'dropdown',
      field: 'fund',
      label: 'Fund',
      placeholder: 'All Funds',
      options: funds.map((f) => ({ value: f.name, label: f.name })),
    },
  ];

  const handleControlChange = (field: string, value: string) => {
    setControlValues((prev) => ({ ...prev, [field]: value }));
    if (field === 'period') {
      dispatch({ type: 'SET_PERIOD', payload: { period: value } });
    }
    // Reset selection when filters change
    setSelectedDealIndex(null);
  };

  // ─── Deals Table ─────────────────────────────────────────────────────────
  const filteredDeals = useMemo(() => {
    let result = state.deals;
    if (controlValues.fund) {
      // Filter deals by fund — match entities' names against fund abbreviations
      const selectedFund = funds.find((f) => f.name === controlValues.fund);
      if (selectedFund) {
        result = result.filter((deal) =>
          deal.entities.some((e) =>
            e.entityName.toLowerCase().includes(selectedFund.abbreviation.toLowerCase())
          )
        );
      }
    }
    return result;
  }, [state.deals, controlValues.fund]);

  const dealColumns: ColumnDef[] = [
    { key: 'id', label: 'Deal ID', sortable: true },
    { key: 'name', label: 'Deal Name', sortable: true },
    { key: 'assetClass', label: 'Asset Class', sortable: true },
    { key: 'totalDealSize', label: 'Total Deal Size', sortable: true, format: 'currency' },
    { key: 'closeDate', label: 'Close Date', sortable: true, format: 'date' },
    { key: 'allocationStatus', label: 'Allocation Status', sortable: true },
    { key: 'allocationPercentageTotal', label: 'Allocation % Total', sortable: true, format: 'percentage' },
  ];

  const handleRowClick = (_row: Record<string, any>, index: number) => {
    if (isGated) return;
    setSelectedDealIndex(index === selectedDealIndex ? null : index);
  };

  // ─── Selected Deal ───────────────────────────────────────────────────────
  const selectedDeal = selectedDealIndex !== null ? filteredDeals[selectedDealIndex] : null;
  const isDraft = selectedDeal?.allocationStatus === 'Draft';

  // Allocation breakdown columns (read-only view)
  const breakdownColumns: ColumnDef[] = [
    { key: 'entityName', label: 'Entity Name' },
    { key: 'entityType', label: 'Entity Type' },
    { key: 'allocationPercentage', label: 'Allocation Percentage', format: 'percentage' },
    { key: 'allocatedAmount', label: 'Allocated Amount', format: 'currency' },
  ];

  // InputTable columns for editing (Draft deals)
  const inputColumns: ColumnDef[] = [
    { key: 'entityName', label: 'Entity Name' },
    { key: 'entityType', label: 'Entity Type' },
    { key: 'allocationPercentage', label: 'Allocation %', format: 'percentage', editable: true },
    { key: 'allocatedAmount', label: 'Allocated Amount', format: 'currency' },
  ];

  // Prepare InputTable data
  const inputTableData: EditableRow[] = useMemo(() => {
    if (!selectedDeal) return [];
    return selectedDeal.entities.map((entity) => ({
      id: entity.entityId,
      entityName: entity.entityName,
      entityType: entity.entityType,
      allocationPercentage: entity.allocationPercentage,
      allocatedAmount: entity.allocatedAmount,
    }));
  }, [selectedDeal]);

  // Validation
  const validation = useMemo(() => {
    if (!selectedDeal) return { valid: true, total: 0 };
    return validateAllocationTotal(
      selectedDeal.entities.map((e) => ({ percentage: e.allocationPercentage }))
    );
  }, [selectedDeal]);

  // ─── Handlers ────────────────────────────────────────────────────────────
  const handleAllocationChange = (rowId: string, _field: string, value: number) => {
    if (!selectedDeal || isGated) return;
    dispatch({
      type: 'UPDATE_DEAL_ALLOCATION',
      payload: {
        dealId: selectedDeal.id,
        entityId: rowId,
        percentage: value,
      },
    });
  };

  const handleSubmitForApproval = () => {
    if (!selectedDeal || !isDraft || isGated) return;
    dispatch({
      type: 'SUBMIT_DEAL',
      payload: { dealId: selectedDeal.id },
    });
    setSelectedDealIndex(null);
  };

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    <div className={`space-y-6 ${isGated ? 'opacity-50' : ''}`}>
      {/* Persistent notice about blocker dependency */}
      <div className="bg-amber-50 border border-amber-300 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <span className="text-amber-600 text-lg">⚠️</span>
          <div>
            <p className="text-sm font-medium text-amber-800">
              Deal Allocation Dependency
            </p>
            <p className="text-sm text-amber-700 mt-1">
              Deal allocation is performed at the fund level after all 42 blocker allocations
              for the selected Allocation Period are crystallized.
              Currently <strong>{state.blockersCrystallizedCount}/42</strong> blockers are crystallized.
            </p>
          </div>
        </div>
      </div>

      {/* Gating overlay message */}
      {isGated && (
        <div className="bg-red-50 border border-red-300 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <span className="text-red-600 text-lg">🔒</span>
            <div>
              <p className="text-sm font-medium text-red-800">
                Deal Allocation Locked
              </p>
              <p className="text-sm text-red-700 mt-1">
                All 42 blocker allocations must be crystallized before deal allocations can be edited.
                Please complete the Blocker Allocation workflow first.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Control Bar */}
      <ControlBar
        controls={controls}
        values={controlValues}
        onChange={handleControlChange}
        disabled={isGated}
      />

      {/* Deals DataTable */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Deals</h3>
        <DataTable
          columns={dealColumns}
          data={filteredDeals}
          onRowClick={handleRowClick}
          selectedRowIndex={selectedDealIndex ?? undefined}
        />
      </div>

      {/* Selected Deal — Allocation Breakdown */}
      {selectedDeal && (
        <div className="border border-gray-200 rounded-lg p-6 bg-white space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-md font-semibold text-gray-800">
                Allocation Breakdown — {selectedDeal.name}
              </h4>
              <p className="text-sm text-gray-500 mt-1">
                Total Deal Size: {formatCurrency(selectedDeal.totalDealSize)} | Status: {selectedDeal.allocationStatus}
              </p>
            </div>
            <button
              onClick={handleSubmitForApproval}
              disabled={!isDraft || isGated || !validation.valid}
              className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
                isDraft && !isGated && validation.valid
                  ? 'bg-[#C9A84C] text-white hover:bg-[#b8993f]'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Submit for Approval
            </button>
          </div>

          {/* Allocation table — editable for Draft, read-only otherwise */}
          {isDraft ? (
            <InputTable
              columns={inputColumns}
              data={inputTableData}
              onChange={handleAllocationChange}
              disabled={isGated}
            />
          ) : (
            <DataTable
              columns={breakdownColumns}
              data={selectedDeal.entities}
            />
          )}

          {/* Validation warning */}
          {!validation.valid && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
              <span>⚠️</span>
              <span>
                {validation.message} (Total: {validation.total.toFixed(2)}%)
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
