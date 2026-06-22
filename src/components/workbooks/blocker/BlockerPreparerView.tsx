'use client';

/**
 * BlockerPreparerView — Preparer view for the Blocker Allocation workbook.
 *
 * Renders:
 * - ControlBar with Allocation Period dropdown and filters (SPV, Fund, Status)
 * - SLA dashboard summary (total 42, on-track, at-risk, overdue counts)
 * - DataTable listing all 42 blocker entities with SLA row highlighting
 * - InputTable for editing investor allocation percentages on selected blocker
 * - Allocation validation (total ≤ 100%) and "Submit for Approval" action
 *
 * Requirements: 7.5, 7.6, 7.7, 7.8, 7.9, 7.10, 7.18, 10.4, 10.5, 10.6
 */

import { useState, useMemo, useCallback } from 'react';
import { useAppState } from '@/state/AppStateContext';
import { ControlBar } from '@/components/shared/ControlBar';
import DataTable from '@/components/shared/DataTable';
import InputTable, { EditableRow } from '@/components/shared/InputTable';
import { ControlConfig } from '@/types/ui';
import { ColumnDef } from '@/types/ui';
import { BlockerEntity } from '@/types/index';
import { calculateSLAStatus, SLAStatus } from '@/utils/sla';
import { validateAllocationTotal } from '@/utils/allocation';
import { formatCurrency } from '@/utils/format';
import { funds } from '@/data/funds';
import { spvs } from '@/data/spvs';

// ─── Column Definitions ──────────────────────────────────────────────────────

const blockerColumns: ColumnDef[] = [
  { key: 'name', label: 'Blocker Name', sortable: true },
  { key: 'blockerType', label: 'Blocker Type', sortable: true },
  { key: 'underlyingSPV', label: 'Underlying SPV', sortable: true },
  { key: 'slaDeadline', label: 'SLA Deadline', sortable: true, format: 'date' },
  { key: 'allocationStatus', label: 'Allocation Status', sortable: true },
  { key: 'allocatedAmount', label: 'Allocated Amount', sortable: true, format: 'currency' },
];

const investorAllocationColumns: ColumnDef[] = [
  { key: 'investorName', label: 'Investor Name' },
  { key: 'allocationPercentage', label: 'Allocation %', format: 'percentage', editable: true },
  { key: 'allocatedAmount', label: 'Allocated Amount', format: 'currency' },
];

// ─── Allocation Period Options ───────────────────────────────────────────────

const allocationPeriodOptions = [
  { value: '2025-01', label: 'January 2025' },
  { value: '2025-02', label: 'February 2025' },
  { value: '2025-03', label: 'March 2025' },
  { value: '2024-12', label: 'December 2024' },
  { value: '2024-11', label: 'November 2024' },
];

// ─── Component ───────────────────────────────────────────────────────────────

export default function BlockerPreparerView() {
  const { state, dispatch } = useAppState();
  const { blockerEntities, selectedPeriod } = state;

  // Local UI state
  const [selectedBlockerIndex, setSelectedBlockerIndex] = useState<number | null>(null);
  const [filterSPV, setFilterSPV] = useState<string>('');
  const [filterFund, setFilterFund] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');

  // Current date for SLA calculations
  const currentDate = useMemo(() => new Date().toISOString().split('T')[0], []);

  // ─── Control Bar Configuration ─────────────────────────────────────────────

  const spvOptions = useMemo(() => {
    const uniqueSPVs = Array.from(new Set(blockerEntities.map((b) => b.underlyingSPV)));
    return uniqueSPVs.map((spv) => ({ value: spv, label: spv }));
  }, [blockerEntities]);

  const fundOptions = useMemo(
    () => funds.map((f) => ({ value: f.abbreviation, label: f.name })),
    []
  );

  const controls: ControlConfig[] = useMemo(
    () => [
      {
        type: 'dropdown' as const,
        field: 'period',
        label: 'Allocation Period',
        options: allocationPeriodOptions,
      },
      {
        type: 'dropdown' as const,
        field: 'spv',
        label: 'Filter by SPV',
        options: spvOptions,
        placeholder: 'All SPVs',
      },
      {
        type: 'dropdown' as const,
        field: 'fund',
        label: 'Filter by Fund',
        options: fundOptions,
        placeholder: 'All Funds',
      },
      {
        type: 'dropdown' as const,
        field: 'status',
        label: 'Filter by Status',
        options: [
          { value: 'Draft', label: 'Draft' },
          { value: 'Submitted', label: 'Submitted' },
          { value: 'Approved', label: 'Approved' },
          { value: 'Crystallized', label: 'Crystallized' },
        ],
        placeholder: 'All Statuses',
      },
    ],
    [spvOptions, fundOptions]
  );

  const controlValues = useMemo(
    () => ({
      period: selectedPeriod,
      spv: filterSPV,
      fund: filterFund,
      status: filterStatus,
    }),
    [selectedPeriod, filterSPV, filterFund, filterStatus]
  );

  const handleControlChange = useCallback(
    (field: string, value: string) => {
      switch (field) {
        case 'period':
          dispatch({ type: 'SET_PERIOD', payload: { period: value } });
          break;
        case 'spv':
          setFilterSPV(value);
          setSelectedBlockerIndex(null);
          break;
        case 'fund':
          setFilterFund(value);
          setSelectedBlockerIndex(null);
          break;
        case 'status':
          setFilterStatus(value);
          setSelectedBlockerIndex(null);
          break;
      }
    },
    [dispatch]
  );

  // ─── Filtered Data ─────────────────────────────────────────────────────────

  const filteredBlockers = useMemo(() => {
    let result = blockerEntities;

    if (filterSPV) {
      result = result.filter((b) => b.underlyingSPV === filterSPV);
    }

    if (filterFund) {
      result = result.filter((b) => b.name.startsWith(filterFund));
    }

    if (filterStatus) {
      result = result.filter((b) => b.allocationStatus === filterStatus);
    }

    return result;
  }, [blockerEntities, filterSPV, filterFund, filterStatus]);

  // ─── SLA Dashboard ─────────────────────────────────────────────────────────

  const slaSummary = useMemo(() => {
    let onTrack = 0;
    let atRisk = 0;
    let overdue = 0;

    blockerEntities.forEach((b) => {
      const status = calculateSLAStatus(b.slaDeadline, currentDate);
      if (status === 'on-track') onTrack++;
      else if (status === 'at-risk') atRisk++;
      else overdue++;
    });

    return { total: blockerEntities.length, onTrack, atRisk, overdue };
  }, [blockerEntities, currentDate]);

  // ─── Row Highlighting ──────────────────────────────────────────────────────

  const rowHighlight = useCallback(
    (row: Record<string, any>): 'amber' | 'red' | null => {
      const slaStatus = calculateSLAStatus(row.slaDeadline as string, currentDate);
      if (slaStatus === 'overdue') return 'red';
      if (slaStatus === 'at-risk') return 'amber';
      return null;
    },
    [currentDate]
  );

  // ─── Row Selection ─────────────────────────────────────────────────────────

  const handleRowClick = useCallback(
    (_row: Record<string, any>, index: number) => {
      setSelectedBlockerIndex(index);
    },
    []
  );

  // ─── Selected Blocker & Allocation Editing ─────────────────────────────────

  const selectedBlocker: BlockerEntity | null = useMemo(() => {
    if (selectedBlockerIndex === null) return null;
    return filteredBlockers[selectedBlockerIndex] ?? null;
  }, [filteredBlockers, selectedBlockerIndex]);

  const investorTableData: EditableRow[] = useMemo(() => {
    if (!selectedBlocker) return [];
    return selectedBlocker.investors.map((inv) => ({
      id: inv.investorId,
      investorName: inv.investorName,
      allocationPercentage: inv.allocationPercentage,
      allocatedAmount: inv.allocatedAmount,
    }));
  }, [selectedBlocker]);

  const allocationValidation = useMemo(() => {
    if (!selectedBlocker) return { valid: true, total: 0 };
    return validateAllocationTotal(
      selectedBlocker.investors.map((inv) => ({ percentage: inv.allocationPercentage }))
    );
  }, [selectedBlocker]);

  // ─── Allocation Change Handler (recalculate within 500ms via React state) ──

  const handleAllocationChange = useCallback(
    (rowId: string, _field: string, value: number) => {
      if (!selectedBlocker) return;
      dispatch({
        type: 'UPDATE_BLOCKER_ALLOCATION',
        payload: {
          blockerId: selectedBlocker.id,
          investorId: rowId,
          percentage: value,
        },
      });
    },
    [dispatch, selectedBlocker]
  );

  // ─── Submit for Approval ───────────────────────────────────────────────────

  const canSubmit = useMemo(() => {
    if (!selectedBlocker) return false;
    if (selectedBlocker.allocationStatus !== 'Draft') return false;
    // Only allow submit if total does not exceed 100%
    const validation = validateAllocationTotal(
      selectedBlocker.investors.map((inv) => ({ percentage: inv.allocationPercentage }))
    );
    return validation.total <= 100;
  }, [selectedBlocker]);

  const handleSubmitForApproval = useCallback(() => {
    if (!selectedBlocker || !canSubmit) return;
    dispatch({
      type: 'SUBMIT_BLOCKER',
      payload: { blockerId: selectedBlocker.id },
    });
  }, [dispatch, selectedBlocker, canSubmit]);

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* ControlBar */}
      <ControlBar
        controls={controls}
        values={controlValues}
        onChange={handleControlChange}
      />

      {/* SLA Dashboard Summary */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-citco-text">{slaSummary.total}</p>
          <p className="text-sm text-gray-600">Total Blockers</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-green-700">{slaSummary.onTrack}</p>
          <p className="text-sm text-green-600">On Track</p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-amber-700">{slaSummary.atRisk}</p>
          <p className="text-sm text-amber-600">At Risk</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-red-700">{slaSummary.overdue}</p>
          <p className="text-sm text-red-600">Overdue</p>
        </div>
      </div>

      {/* Blocker DataTable */}
      <div>
        <h3 className="text-lg font-semibold text-citco-text mb-3">
          Blocker Entities ({filteredBlockers.length})
        </h3>
        <DataTable
          columns={blockerColumns}
          data={filteredBlockers}
          onRowClick={handleRowClick}
          selectedRowIndex={selectedBlockerIndex ?? undefined}
          rowHighlight={rowHighlight}
        />
      </div>

      {/* Selected Blocker Detail — InputTable */}
      {selectedBlocker && (
        <div className="border border-gray-200 rounded-lg p-4 bg-white space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-lg font-semibold text-citco-text">
                {selectedBlocker.name}
              </h4>
              <p className="text-sm text-gray-600">
                Total Allocated: {formatCurrency(selectedBlocker.allocatedAmount)} |
                Status: <span className="font-medium">{selectedBlocker.allocationStatus}</span>
              </p>
            </div>
            <button
              onClick={handleSubmitForApproval}
              disabled={!canSubmit}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                canSubmit
                  ? 'bg-citco-gold text-citco-navy hover:bg-citco-gold/90'
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
            >
              Submit for Approval
            </button>
          </div>

          {/* Allocation Validation Warning */}
          {!allocationValidation.valid && allocationValidation.total > 100 && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-700">
              ⚠️ {allocationValidation.message} — Submission is blocked until allocation total is ≤ 100%.
            </div>
          )}
          {!allocationValidation.valid && allocationValidation.total < 100 && (
            <div className="bg-amber-50 border border-amber-200 rounded-md p-3 text-sm text-amber-700">
              ⚠️ {allocationValidation.message}
            </div>
          )}

          {/* Investor Allocation InputTable */}
          <InputTable
            columns={investorAllocationColumns}
            data={investorTableData}
            onChange={handleAllocationChange}
            disabled={selectedBlocker.allocationStatus !== 'Draft'}
          />

          {selectedBlocker.allocationStatus !== 'Draft' && (
            <p className="text-sm text-gray-500 italic">
              This allocation is in &quot;{selectedBlocker.allocationStatus}&quot; status and cannot be edited.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
