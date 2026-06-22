'use client';

/**
 * Deal Allocation Approver View tab.
 *
 * Displays a DataTable filtered to deals in "Submitted" status awaiting approval.
 * On row select, shows allocation details in read-only mode with Approve and
 * Return to Preparer actions. Handles crystallization locking and re-open functionality.
 *
 * Requirements: 8.14, 8.15, 8.16, 8.17, 8.18, 8.19
 */

import React, { useState, useMemo } from 'react';
import { useAppState } from '@/state/AppStateContext';
import DataTable from '@/components/shared/DataTable';
import DetailPanel from '@/components/shared/DetailPanel';
import { ColumnDef, ActionButton, DetailField } from '@/types/ui';
import { Deal } from '@/types/index';

/** Columns for the submitted deals DataTable */
const submittedDealColumns: ColumnDef[] = [
  { key: 'name', label: 'Deal Name', sortable: true },
  { key: 'assetClass', label: 'Asset Class', sortable: true },
  { key: 'totalDealSize', label: 'Total Deal Size', sortable: true, format: 'currency' },
  { key: 'closeDate', label: 'Close Date', sortable: true, format: 'date' },
  { key: 'allocationStatus', label: 'Allocation Status', sortable: true },
  { key: 'allocationPercentageTotal', label: 'Allocation % Total', sortable: true, format: 'percentage' },
];

/** Columns for the entity allocation breakdown (read-only) */
const entityColumns: ColumnDef[] = [
  { key: 'entityName', label: 'Entity Name', sortable: false },
  { key: 'entityType', label: 'Entity Type', sortable: false },
  { key: 'allocationPercentage', label: 'Allocation %', sortable: false, format: 'percentage' },
  { key: 'allocatedAmount', label: 'Allocated Amount', sortable: false, format: 'currency' },
];

export default function DealApproverView() {
  const { state, dispatch } = useAppState();
  const [selectedDealIndex, setSelectedDealIndex] = useState<number | null>(null);

  // Filter deals to show Submitted ones for approval queue, plus Crystallized for re-open
  const submittedDeals = useMemo(
    () => state.deals.filter((d) => d.allocationStatus === 'Submitted'),
    [state.deals]
  );

  const crystallizedDeals = useMemo(
    () => state.deals.filter((d) => d.allocationStatus === 'Crystallized'),
    [state.deals]
  );

  // Combine for display: submitted first, then crystallized
  const approverDeals = useMemo(
    () => [...submittedDeals, ...crystallizedDeals],
    [submittedDeals, crystallizedDeals]
  );

  const selectedDeal: Deal | null = useMemo(() => {
    if (selectedDealIndex === null) return null;
    return approverDeals[selectedDealIndex] ?? null;
  }, [selectedDealIndex, approverDeals]);

  const handleRowClick = (_row: Record<string, any>, index: number) => {
    setSelectedDealIndex(index);
  };

  const handleClosePanel = () => {
    setSelectedDealIndex(null);
  };

  // Build detail panel fields for selected deal
  const detailFields: DetailField[] = selectedDeal
    ? [
        { label: 'Deal Name', value: selectedDeal.name },
        { label: 'Asset Class', value: selectedDeal.assetClass },
        { label: 'Total Deal Size', value: selectedDeal.totalDealSize, format: 'currency' },
        { label: 'Close Date', value: selectedDeal.closeDate, format: 'date' },
        { label: 'Allocation Status', value: selectedDeal.allocationStatus },
        { label: 'Allocation % Total', value: selectedDeal.allocationPercentageTotal, format: 'percentage' },
      ]
    : [];

  // Build action buttons based on deal status
  const detailActions: ActionButton[] = useMemo(() => {
    if (!selectedDeal) return [];

    if (selectedDeal.allocationStatus === 'Submitted') {
      return [
        {
          label: 'Approve',
          variant: 'primary',
          onClick: () => {
            dispatch({ type: 'APPROVE_DEAL', payload: { dealId: selectedDeal.id } });
            setSelectedDealIndex(null);
          },
        },
        {
          label: 'Return to Preparer',
          variant: 'danger',
          onClick: () => {
            dispatch({
              type: 'REJECT_DEAL',
              payload: { dealId: selectedDeal.id, comment: 'Returned to preparer for corrections' },
            });
            setSelectedDealIndex(null);
          },
          requiresComment: true,
        },
      ];
    }

    if (selectedDeal.allocationStatus === 'Crystallized') {
      return [
        {
          label: 'Re-open',
          variant: 'secondary',
          onClick: () => {
            dispatch({ type: 'REOPEN_DEAL', payload: { dealId: selectedDeal.id } });
            setSelectedDealIndex(null);
          },
        },
      ];
    }

    return [];
  }, [selectedDeal, dispatch]);

  return (
    <div className="flex gap-4 h-full">
      {/* Main content area */}
      <div className="flex-1 min-w-0">
        <h2 className="text-heading font-semibold text-citco-text mb-4">
          Deal Allocation (Approver View)
        </h2>

        {/* Submitted deals queue */}
        {approverDeals.length === 0 ? (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
            <p className="text-gray-500 italic">
              No deal allocations awaiting review. All deals are either in Draft or have been processed.
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-600 mb-3">
              {submittedDeals.length} deal{submittedDeals.length !== 1 ? 's' : ''} awaiting approval
              {crystallizedDeals.length > 0 && (
                <span className="ml-2 text-gray-400">
                  • {crystallizedDeals.length} crystallized
                </span>
              )}
            </p>
            <DataTable
              columns={submittedDealColumns}
              data={approverDeals}
              onRowClick={handleRowClick}
              selectedRowIndex={selectedDealIndex ?? undefined}
              rowHighlight={(row) => {
                if (row.allocationStatus === 'Crystallized') return 'green';
                return null;
              }}
            />
          </>
        )}
      </div>

      {/* Detail Panel */}
      {selectedDeal && (
        <DetailPanel
          title={`Deal: ${selectedDeal.name}`}
          fields={detailFields}
          actions={detailActions}
          onClose={handleClosePanel}
        >
          {/* Read-only allocation breakdown */}
          <div className="mt-4">
            <h3 className="text-sm font-semibold text-citco-text mb-2">
              Entity Allocation Breakdown
            </h3>

            {/* Crystallization indicator */}
            {selectedDeal.allocationStatus === 'Crystallized' && (
              <div className="mb-3 px-3 py-2 bg-blue-50 border border-blue-200 rounded-md flex items-center gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-blue-600"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-sm text-blue-700 font-medium">
                  Crystallized — Read Only
                </span>
              </div>
            )}

            <DataTable
              columns={entityColumns}
              data={selectedDeal.entities}
            />
          </div>
        </DetailPanel>
      )}
    </div>
  );
}
