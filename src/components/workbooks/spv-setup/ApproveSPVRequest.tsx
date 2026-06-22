'use client';

/**
 * ApproveSPVRequest — Approve New SPV Setup Request tab.
 *
 * Displays a DataTable of pending SPV setup requests. On row click, opens a
 * DetailPanel with full request details and Approve/Reject actions.
 * Approved rows show a green tint, Rejected rows a red tint, Pending rows are normal.
 *
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6
 */

import React, { useState, useCallback } from 'react';
import DataTable from '@/components/shared/DataTable';
import DetailPanel from '@/components/shared/DetailPanel';
import { useAppState } from '@/state/AppStateContext';
import { ColumnDef } from '@/types/ui';
import { SPVRequest } from '@/types/index';

const columns: ColumnDef[] = [
  { key: 'id', label: 'Request ID', sortable: true },
  { key: 'spvName', label: 'SPV Name', sortable: true },
  { key: 'spvType', label: 'SPV Type', sortable: true },
  { key: 'jurisdiction', label: 'Jurisdiction', sortable: true },
  { key: 'requestedBy', label: 'Requested By', sortable: true },
  { key: 'requestDate', label: 'Request Date', sortable: true, format: 'date' },
  { key: 'status', label: 'Status', sortable: true },
];

export default function ApproveSPVRequest() {
  const { state, dispatch } = useAppState();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectComment, setRejectComment] = useState('');

  const requests = state.spvRequests;

  const selectedRequest: SPVRequest | null =
    selectedIndex !== null ? requests[selectedIndex] : null;

  const handleRowClick = useCallback((_row: Record<string, any>, index: number) => {
    setSelectedIndex(index);
    setRejectMode(false);
    setRejectComment('');
  }, []);

  const handleClosePanel = useCallback(() => {
    setSelectedIndex(null);
    setRejectMode(false);
    setRejectComment('');
  }, []);

  const handleApprove = useCallback(() => {
    if (!selectedRequest) return;
    dispatch({
      type: 'APPROVE_SPV_REQUEST',
      payload: { requestId: selectedRequest.id },
    });
    setSelectedIndex(null);
  }, [selectedRequest, dispatch]);

  const handleRejectClick = useCallback(() => {
    setRejectMode(true);
  }, []);

  const handleRejectConfirm = useCallback(() => {
    if (!selectedRequest || rejectComment.trim().length === 0) return;
    dispatch({
      type: 'REJECT_SPV_REQUEST',
      payload: { requestId: selectedRequest.id, reason: rejectComment.trim() },
    });
    setSelectedIndex(null);
    setRejectMode(false);
    setRejectComment('');
  }, [selectedRequest, rejectComment, dispatch]);

  const handleRejectCancel = useCallback(() => {
    setRejectMode(false);
    setRejectComment('');
  }, []);

  /**
   * Row highlight logic:
   * - Approved rows get a subtle green tint
   * - Rejected rows get a subtle red tint
   * - Pending rows are normal (no highlight)
   */
  const rowHighlight = useCallback((row: Record<string, any>): 'amber' | 'red' | 'green' | null => {
    if (row.status === 'Approved') return 'green';
    if (row.status === 'Rejected') return 'red';
    return null;
  }, []);

  // Build detail panel fields
  const detailFields = selectedRequest
    ? [
        { label: 'Request ID', value: selectedRequest.id },
        { label: 'SPV Name', value: selectedRequest.spvName },
        { label: 'SPV Type', value: selectedRequest.spvType },
        { label: 'Jurisdiction', value: selectedRequest.jurisdiction },
        { label: 'Formation Date', value: selectedRequest.formationDate, format: 'date' as const },
        { label: 'Managing Entity', value: selectedRequest.managingEntity },
        { label: 'Fund Association', value: selectedRequest.fundAssociation },
        { label: 'Purpose Description', value: selectedRequest.purposeDescription },
        { label: 'Requested By', value: selectedRequest.requestedBy },
        { label: 'Request Date', value: selectedRequest.requestDate, format: 'date' as const },
        { label: 'Status', value: selectedRequest.status },
        ...(selectedRequest.rejectionReason
          ? [{ label: 'Rejection Reason', value: selectedRequest.rejectionReason }]
          : []),
      ]
    : [];

  // Only show action buttons for Pending Approval requests
  const isPending = selectedRequest?.status === 'Pending Approval';

  return (
    <div className="flex gap-4 h-full">
      {/* Main content: DataTable */}
      <div className={`flex-1 min-w-0 ${selectedIndex !== null ? '' : ''}`}>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-white">Approve New SPV Setup Request</h2>
          <p className="text-sm text-gray-500 mt-1">
            Review and approve or reject pending SPV setup requests.
          </p>
        </div>

        <DataTable
          columns={columns}
          data={requests as unknown as Record<string, any>[]}
          onRowClick={handleRowClick}
          selectedRowIndex={selectedIndex ?? undefined}
          rowHighlight={rowHighlight}
        />
      </div>

      {/* Detail Panel */}
      {selectedRequest && (
        <div className="w-96 flex-shrink-0">
          <DetailPanel
            title="SPV Request Details"
            fields={detailFields}
            onClose={handleClosePanel}
            actions={
              isPending
                ? [
                    {
                      label: 'Approve',
                      variant: 'primary',
                      onClick: handleApprove,
                    },
                    {
                      label: 'Reject',
                      variant: 'danger',
                      onClick: handleRejectClick,
                    },
                  ]
                : undefined
            }
          >
            {/* Custom reject comment field (not using requiresComment to give more control) */}
            {rejectMode && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <label className="block text-sm font-medium text-red-800 mb-2">
                  Rejection Reason (required)
                </label>
                <textarea
                  value={rejectComment}
                  onChange={(e) => setRejectComment(e.target.value)}
                  placeholder="Enter reason for rejection..."
                  className="w-full border border-red-300 rounded-md p-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-400 resize-none"
                  rows={3}
                  maxLength={500}
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={handleRejectConfirm}
                    disabled={rejectComment.trim().length === 0}
                    className="px-3 py-1.5 text-sm rounded-md bg-red-600 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-700 transition-colors"
                  >
                    Confirm Rejection
                  </button>
                  <button
                    onClick={handleRejectCancel}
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
