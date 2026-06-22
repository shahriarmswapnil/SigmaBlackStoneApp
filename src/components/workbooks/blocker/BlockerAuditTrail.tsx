'use client';

/**
 * BlockerAuditTrail — Displays a chronological record of all changes
 * made to blocker allocations in a DataTable.
 *
 * Columns: Timestamp, User, Blocker Name, Field Changed, Old Value, New Value, Action Type
 * Data source: state.blockerAuditTrail
 *
 * Requirements: 7.17
 */

import { useAppState } from '@/state/AppStateContext';
import DataTable from '@/components/shared/DataTable';
import { ColumnDef } from '@/types/ui';

const auditColumns: ColumnDef[] = [
  { key: 'timestamp', label: 'Timestamp', sortable: true, format: 'date' },
  { key: 'user', label: 'User', sortable: true, format: 'text' },
  { key: 'entityName', label: 'Blocker Name', sortable: true, format: 'text' },
  { key: 'fieldChanged', label: 'Field Changed', sortable: true, format: 'text' },
  { key: 'oldValue', label: 'Old Value', sortable: false, format: 'text' },
  { key: 'newValue', label: 'New Value', sortable: false, format: 'text' },
  { key: 'actionType', label: 'Action Type', sortable: true, format: 'text' },
];

export default function BlockerAuditTrail() {
  const { state } = useAppState();
  const { blockerAuditTrail } = state;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-white">Blocker Allocation Audit Trail</h2>
      <p className="text-sm text-gray-400">
        Chronological record of all changes made to blocker allocations.
      </p>
      <DataTable columns={auditColumns} data={blockerAuditTrail} />
    </div>
  );
}
