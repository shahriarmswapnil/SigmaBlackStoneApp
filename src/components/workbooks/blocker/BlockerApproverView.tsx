'use client';

/**
 * BlockerApproverView — Blocker Allocation (Approver View) tab.
 *
 * Displays a DataTable filtered to "Submitted" and "Crystallized" status allocations.
 * On row select: displays read-only allocation details with Approve and Return to Preparer buttons.
 * - Approve: updates to "Approved" and applies crystallization (locks allocation)
 * - Return to Preparer: requires comment (max 500 chars), updates to "Draft" with feedback
 * - Crystallized allocations: read-only indicator, "Re-open" button to revert to Draft
 *
 * Requirements: 7.11, 7.12, 7.13, 7.14, 7.15, 7.16
 */

import React, { useState, useCallback, useMemo } from 'react';
import DataTable from '@/components/shared/DataTable';
import DetailPanel from '@/components/shared/DetailPanel';
import { useAppState } from '@/state/AppStateContext';
import { ColumnDef, DetailField } from '@/types/ui';
import { BlockerEntity } from '@/types/index';
import { formatCurrency } from '@/utils/format';

const columns: ColumnDef[] = [
  { key: 'name', label: 'Blocker Name', sortable: true },
  { key: 'blockerType', label: 'Blocker Type', sortable: true },
  { key: 'underlyingSPV', label: 'Underlying SPV', sortable: true },
  { key: 'slaDeadline', label: 'SLA Deadline', sortable: true, format: 'date' },
  { key: 'allocationStatus', label: 'Allocation Status', sortable: true },
  { key: 'allocatedAmount', label: 'Allocated Amount', sortable: true, format: 'currency' },
];

/** Investor allocation detail columns shown in read-only mode */
const investorColumns: ColumnDef[] = [
  { key: 'investorName', label: 'Investor Name', sortable: false },
  { key: 'allocationPercentage', label: 'Allocation %', sortable: false, format: 'percentage' },
  { key: 'allocatedAmount', label: 'Allocated Amount', sortable: false, format: 'currency' },
];

export default function BlockerApproverView() {
  const { state, dispatch } = useAppState();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [returnMode, setReturnMode] = useState(false);
  const [returnComment, setReturnComment] = useState('');

  // Filter to show Submitted and Crystallized allocations for the approver view
  const approverEntities = useMemo(() => {
    return state.blockerEntities.filter(
      (b) => b.allocationStatus === 'Submitted' || b.allocationStatus === 'Crystallized'
    );
  }, [state.blockerEntities]);

  const selectedEntity: BlockerEntity | null =
    selectedIndex !== null ? approverEntities[selectedIndex] : null;

  const handleRowClick = useCallback((_row: Record<string, any>, index: number) => {
    setSelectedIndex(index);
    setReturnMode(false);
    setReturnComment('');
  }, []);

  const handleClosePanel = useCallback(() => {
    setSelectedIndex(null);
    setReturnMode(false);
    setReturnComment('');
  }, []);

  const handleApprove = useCallback(() => {
    if (!selectedEntity) return;
    dispatch({
      type: 'APPROVE_BLOCKER',
      payload: { blockerId: selectedEntity.id },
    });
    setSelectedIndex(null);
  }, [selectedEntity, dispatch]);

  const handleReturnClick = useCallback(() => {
    setReturnMode(true);
  }, []);

  const handleReturnConfirm = useCallback(() => {
    if (!selectedEntity || returnComment.trim().length === 0) return;
    dispatch({
      type: 'REJECT_BLOCKER',
      payload: { blockerId: selectedEntity.id, comment: returnComment.trim() },
    });
    setSelectedIndex(null);
    setReturnMode(false);
    setReturnComment('');
  }, [selectedEntity, returnComment, dispatch]);

  const handleReturnCancel = useCallback(() => {
    setReturnMode(false);
    setReturnComment('');
  }, []);

  const handleReopen = useCallback(() => {
    if (!selectedEntity) return;
    dispatch({
      type: 'REOPEN_BLOCKER',
      payload: { blockerId: selectedEntity.id },
    });
    setSelectedIndex(null);
  }, [selectedEntity, dispatch]);

  // Build detail fields for the selected entity
  const detailFields: DetailField[] = selectedEntity
    ? [
        { label: 'Blocker Name', value: selectedEntity.name },
        { label: 'Blocker Type', value: selectedEntity.blockerType },
        { label: 'Underlying SPV', value: selectedEntity.underlyingSPV },
        { label: 'SLA Deadline', value: selectedEntity.slaDeadline, format: 'date' },
        { label: 'Allocation Status', value: selectedEntity.allocationStatus },
        { label: 'Allocated Amount', value: selectedEntity.allocatedAmount, format: 'currency' },
      ]
    : [];

  // Determine status for action buttons
  const isSubmitted = selectedEntity?.allocationStatus === 'Submitted';
  const isCrystallized = selectedEntity?.allocationStatus === 'Crystallized';

  // Row highlight: crystallized entities get green tint
  const rowHighlight = useCallback((row: Record<string, any>): 'amber' | 'red' | 'green' | null => {
    if (row.allocationStatus === 'Crystallized') return 'green';
    return null;
  }, []);

  return (
    <div className="flex gap-4 h-full">
      {/* Main content: DataTable */}
      <div className="flex-1 min-w-0">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-white">Blocker Allocation (Approver View)</h2>
          <p className="text-sm text-gray-500 mt-1">
            Review submitted blocker allocations. Approve to crystallize or return to preparer with feedback.
          </p>
        </div>

        {approverEntities.length === 0 ? (
          <div className="text-center py-12 text-gray-500 italic">
            No allocations pending review. All allocations are in Draft status.
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={approverEntities as unknown as Record<string, any>[]}
            onRowClick={handleRowClick}
            selectedRowIndex={selectedIndex ?? undefined}
            rowHighlight={rowHighlight}
          />
        )}
      </div>

      {/* Detail Panel */}
      {selectedEntity && (
        <div className="w-96 flex-shrink-0">
          <DetailPanel
            title="Allocation Details"
            fields={detailFields}
            onClose={handleClosePanel}
            actions={
              isSubmitted
                ? [
                    {
                      label: 'Approve',
                      variant: 'primary',
                      onClick: handleApprove,
                    },
                    {
                      label: 'Return to Preparer',
                      variant: 'danger',
                      onClick: handleReturnClick,
                    },
                  ]
                : isCrystallized
                ? [
                    {
                      label: 'Re-open',
                      variant: 'secondary',
                      onClick: handleReopen,
                    },
                  ]
                : undefined
            }
          >
            {/* Crystallization read-only indicator */}
            {isCrystallized && (
              <div className="mb-4 px-3 py-2 bg-blue-50 border border-blue-200 rounded-md">
                <span className="text-sm font-medium text-blue-800">
                  🔒 Crystallized — This allocation is locked and read-only.
                </span>
              </div>
            )}

            {/* Investor allocation breakdown (read-only) */}
            <div className="mt-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">
                Investor Allocation Breakdown
              </h4>
              <DataTable
                columns={investorColumns}
                data={selectedEntity.investors as unknown as Record<string, any>[]}
              />
              <div className="mt-2 text-xs text-gray-500">
                Total: {selectedEntity.investors.reduce((sum, inv) => sum + inv.allocationPercentage, 0).toFixed(2)}%
                ({formatCurrency(selectedEntity.investors.reduce((sum, inv) => sum + inv.allocatedAmount, 0))})
              </div>
            </div>

            {/* Return to Preparer comment field */}
            {returnMode && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <label className="block text-sm font-medium text-red-800 mb-2">
                  Feedback Comment (required, max 500 characters)
                </label>
                <textarea
                  value={returnComment}
                  onChange={(e) => setReturnComment(e.target.value)}
                  placeholder="Enter feedback for the preparer..."
                  className="w-full border border-red-300 rounded-md p-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-400 resize-none"
                  rows={3}
                  maxLength={500}
                />
                <div className="text-xs text-gray-500 mt-1 text-right">
                  {returnComment.length}/500
                </div>
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={handleReturnConfirm}
                    disabled={returnComment.trim().length === 0}
                    className="px-3 py-1.5 text-sm rounded-md bg-red-600 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-700 transition-colors"
                  >
                    Confirm Return
                  </button>
                  <button
                    onClick={handleReturnCancel}
                    className="px-3 py-1.5 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </DetailPanel>
        </div>
      )}
    </div>
  );
}
