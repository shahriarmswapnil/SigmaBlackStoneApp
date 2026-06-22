'use client';

/**
 * DealAuditTrail — Displays a chronological record of all changes
 * made to deal allocations in a DataTable.
 *
 * Columns: Timestamp, User, Deal Name, Field Changed, Old Value, New Value, Action Type
 * Data source: state.dealAuditTrail
 *
 * Requirements: 8.20
 */

import { useAppState } from '@/state/AppStateContext';
import DataTable from '@/components/shared/DataTable';
import { ColumnDef } from '@/types/ui';

const auditColumns: ColumnDef[] = [
  { key: 'timestamp', label: 'Timestamp', sortable: true, format: 'date' },
  { key: 'user', label: 'User', sortable: true, format: 'text' },
  { key: 'entityName', label: 'Deal Name', sortable: true, format: 'text' },
  { key: 'fieldChanged', label: 'Field Changed', sortable: true, format: 'text' },
  { key: 'oldValue', label: 'Old Value', sortable: false, format: 'text' },
  { key: 'newValue', label: 'New Value', sortable: false, format: 'text' },
  { key: 'actionType', label: 'Action Type', sortable: true, format: 'text' },
];

export default function DealAuditTrail() {
  const { state } = useAppState();
  const { dealAuditTrail } = state;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-white">Deal Allocation Audit Trail</h2>
      <p className="text-sm text-gray-400">
        Chronological record of all changes made to deal allocations.
      </p>
      <DataTable columns={auditColumns} data={dealAuditTrail} />
    </div>
  );
}
