'use client';

/**
 * InvestorApproverView — Investor Allocation (Approver View) tab.
 *
 * Displays a DataTable of investor allocations with "Submitted" status.
 * On row select: shows read-only allocation details with Approve and Return to Preparer buttons.
 * - Approve: updates status to "Approved" and crystallizes (locks allocation)
 * - Return to Preparer: requires feedback comment (max 500 chars), reverts to Draft
 * - Crystallized allocations: read-only indicator with "Re-open" button (approver only)
 *
 * Requirements: 9.14, 9.15, 9.16, 9.17, 9.18, 9.19
 */

import React, { useState, useCallback, useMemo } from 'react';
import DataTable from '@/components/shared/DataTable';
import DetailPanel from '@/components/shared/DetailPanel';
import { useAppState } from '@/state/AppStateContext';
import { ColumnDef } from '@/types/ui';
import { Investor } from '@/types/index';
import { formatCurrency } from '@/utils/format';

const columns: ColumnDef[] = [
  { key: 'id', label: 'Investor ID', sortable: true },
  { key: 'name', label: 'Investor Name', sortable: true },
  { key: 'type', label: 'Investor Type', sortable: true },
  { key: 'totalCommitment', label: 'Total Commitment', sortable: true, format: 'currency' },
  { key: 'calledCapital', label: 'Called Capital', sortable: true, format: 'currency' },
  { key: 'ownershipPercentage', label: 'Ownership %', sortable: true, format: 'percentage' },
  { key: 'allocationStatus', label: 'Status', sortable: true },
];

export default function InvestorApproverView() {
  const { state, dispatch } = useAppState();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [returnMode, setReturnMode] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Show both Submitted and Crystallized allocations for the approver view
  const approverInvestors = useMemo(
    () => state.investors.filter(
      (inv) => inv.allocationStatus === 'Submitted' || inv.allocationStatus === 'Crystallized'
    ),
    [state.investors]
  );

  const selectedInvestor: Investor | null =
    selectedIndex !== null ? approverInvestors[selectedIndex] : null;

  const handleRowClick = useCallback((_row: Record<string, any>, index: number) => {
    setSelectedIndex(index);
    setReturnMode(false);
    setFeedback('');
  }, []);

  const handleClosePanel = useCallback(() => {
    setSelectedIndex(null);
    setReturnMode(false);
    setFeedback('');
  }, []);

  const handleApprove = useCallback(() => {
    if (!selectedInvestor) return;
    dispatch({
      type: 'APPROVE_INVESTOR',
      payload: { investorId: selectedInvestor.id },
    });
    setSelectedIndex(null);
  }, [selectedInvestor, dispatch]);

  const handleReturnClick = useCallback(() => {
    setReturnMode(true);
  }, []);

  const handleReturnConfirm = useCallback(() => {
    if (!selectedInvestor || feedback.trim().length === 0) return;
    dispatch({
      type: 'REJECT_INVESTOR',
      payload: { investorId: selectedInvestor.id, comment: feedback.trim() },
    });
    setSelectedIndex(null);
    setReturnMode(false);
    setFeedback('');
  }, [selectedInvestor, feedback, dispatch]);

  const handleReturnCancel = useCallback(() => {
    setReturnMode(false);
    setFeedback('');
  }, []);

  const handleReopen = useCallback(() => {
    if (!selectedInvestor) return;
    dispatch({
      type: 'REOPEN_INVESTOR',
      payload: { investorId: selectedInvestor.id },
    });
    setSelectedIndex(null);
  }, [selectedInvestor, dispatch]);

  // Build detail panel fields for the selected investor
  const detailFields = selectedInvestor
    ? [
        { label: 'Investor ID', value: selectedInvestor.id },
        { label: 'Investor Name', value: selectedInvestor.name },
        { label: 'Investor Type', value: selectedInvestor.type },
        { label: 'Total Commitment', value: selectedInvestor.totalCommitment, format: 'currency' as const },
        { label: 'Called Capital', value: selectedInvestor.calledCapital, format: 'currency' as const },
        { label: 'Remaining Commitment', value: selectedInvestor.remainingCommitment, format: 'currency' as const },
        { label: 'Ownership %', value: selectedInvestor.ownershipPercentage, format: 'percentage' as const },
        { label: 'Allocation Status', value: selectedInvestor.allocationStatus },
      ]
    : [];

  // Determine which actions to show based on status
  const isSubmitted = selectedInvestor?.allocationStatus === 'Submitted';
  const isCrystallized = selectedInvestor?.allocationStatus === 'Crystallized';

  // Build action buttons
  const actions = isSubmitted
    ? [
        { label: 'Approve', variant: 'primary' as const, onClick: handleApprove },
        { label: 'Return to Preparer', variant: 'danger' as const, onClick: handleReturnClick },
      ]
    : isCrystallized
      ? [{ label: 'Re-open', variant: 'secondary' as const, onClick: handleReopen }]
      : undefined;

  return (
    <div className="flex gap-4 h-full">
      {/* Main content: DataTable */}
      <div className="flex-1 min-w-0">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-white">
            Investor Allocation (Approver View)
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Review submitted investor allocations. Approve to crystallize or return to preparer with feedback.
          </p>
        </div>

        {approverInvestors.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg font-medium">No allocations awaiting review</p>
            <p className="text-sm mt-2">
              Investor allocations will appear here once submitted by the preparer.
            </p>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={approverInvestors as unknown as Record<string, any>[]}
            onRowClick={handleRowClick}
            selectedRowIndex={selectedIndex ?? undefined}
          />
        )}
      </div>

      {/* Detail Panel */}
      {selectedInvestor && (
        <div className="w-96 flex-shrink-0">
          <DetailPanel
            title="Investor Allocation Details"
            fields={detailFields}
            onClose={handleClosePanel}
            actions={actions}
          >
            {/* Crystallized read-only indicator */}
            {isCrystallized && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                <div className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-blue-600"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="text-sm font-medium text-blue-800">
                    Crystallized — Read Only
                  </span>
                </div>
                <p className="text-xs text-blue-600 mt-1">
                  This allocation is locked. Use &quot;Re-open&quot; to unlock for corrections.
                </p>
              </div>
            )}

            {/* Allocation breakdown table (read-only) */}
            {selectedInvestor.allocations.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">
                  Allocation Breakdown
                </h4>
                <div className="overflow-x-auto border border-gray-200 rounded">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-gray-100 text-gray-600">
                        <th className="px-2 py-1.5 text-left font-medium">SPV</th>
                        <th className="px-2 py-1.5 text-left font-medium">Deal</th>
                        <th className="px-2 py-1.5 text-right font-medium">%</th>
                        <th className="px-2 py-1.5 text-right font-medium">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedInvestor.allocations.map((alloc, idx) => (
                        <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-2 py-1.5">{alloc.spvName}</td>
                          <td className="px-2 py-1.5">{alloc.dealName}</td>
                          <td className="px-2 py-1.5 text-right">
                            {alloc.allocationPercentage.toFixed(2)}%
                          </td>
                          <td className="px-2 py-1.5 text-right">
                            {formatCurrency(alloc.allocatedAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Return to Preparer feedback form */}
            {returnMode && (
              <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md">
                <label className="block text-sm font-medium text-amber-800 mb-2">
                  Feedback for Preparer (required, max 500 characters)
                </label>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value.slice(0, 500))}
                  placeholder="Enter feedback or reason for returning..."
                  className="w-full border border-amber-300 rounded-md p-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
                  rows={3}
                  maxLength={500}
                />
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-500">
                    {feedback.length}/500 characters
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={handleReturnConfirm}
                      disabled={feedback.trim().length === 0}
                      className="px-3 py-1.5 text-sm rounded-md bg-amber-600 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-amber-700 transition-colors"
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
              </div>
            )}
          </DetailPanel>
        </div>
      )}
    </div>
  );
}
