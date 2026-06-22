'use client';

/**
 * ViewSPVDetails tab component for the New SPV Setup workbook.
 * Displays existing SPVs with filtering capabilities and a detail panel
 * showing SPV information, investor list, and allocation history.
 *
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6
 */

import { useState, useMemo } from 'react';
import { useAppState } from '@/state/AppStateContext';
import { ControlBar } from '@/components/shared/ControlBar';
import DataTable from '@/components/shared/DataTable';
import DetailPanel from '@/components/shared/DetailPanel';
import { ColumnDef, ControlConfig, DetailField } from '@/types/ui';
import { SPV } from '@/types/index';

// ─── Mock Investor Data per SPV ──────────────────────────────────────────────

interface SPVInvestor {
  investorName: string;
  investorType: string;
  commitmentAmount: number;
  ownershipPercentage: number;
}

const spvInvestorMap: Record<string, SPVInvestor[]> = {
  'spv-001': [
    { investorName: 'CalPERS', investorType: 'Pension Fund', commitmentAmount: 450_000_000, ownershipPercentage: 22.0 },
    { investorName: 'MetLife Insurance', investorType: 'Insurance Company', commitmentAmount: 320_000_000, ownershipPercentage: 16.0 },
    { investorName: "Ontario Teachers'", investorType: 'Pension Fund', commitmentAmount: 380_000_000, ownershipPercentage: 19.0 },
  ],
  'spv-002': [
    { investorName: 'GIC Singapore', investorType: 'Sovereign Wealth Fund', commitmentAmount: 500_000_000, ownershipPercentage: 25.0 },
    { investorName: "Ontario Teachers'", investorType: 'Pension Fund', commitmentAmount: 400_000_000, ownershipPercentage: 20.0 },
    { investorName: 'Harvard Endowment', investorType: 'Endowment', commitmentAmount: 280_000_000, ownershipPercentage: 14.0 },
  ],
  'spv-003': [
    { investorName: 'CalPERS', investorType: 'Pension Fund', commitmentAmount: 600_000_000, ownershipPercentage: 18.5 },
    { investorName: 'Harvard Endowment', investorType: 'Endowment', commitmentAmount: 350_000_000, ownershipPercentage: 10.8 },
    { investorName: 'Rockefeller Family Office', investorType: 'Family Office', commitmentAmount: 200_000_000, ownershipPercentage: 8.0 },
  ],
  'spv-004': [
    { investorName: 'GIC Singapore', investorType: 'Sovereign Wealth Fund', commitmentAmount: 420_000_000, ownershipPercentage: 15.2 },
    { investorName: 'MetLife Insurance', investorType: 'Insurance Company', commitmentAmount: 350_000_000, ownershipPercentage: 12.5 },
    { investorName: 'Rockefeller Family Office', investorType: 'Family Office', commitmentAmount: 180_000_000, ownershipPercentage: 8.0 },
  ],
  'spv-005': [
    { investorName: "Ontario Teachers'", investorType: 'Pension Fund', commitmentAmount: 550_000_000, ownershipPercentage: 16.0 },
    { investorName: 'CalPERS', investorType: 'Pension Fund', commitmentAmount: 480_000_000, ownershipPercentage: 14.5 },
    { investorName: 'GIC Singapore', investorType: 'Sovereign Wealth Fund', commitmentAmount: 390_000_000, ownershipPercentage: 12.0 },
  ],
  'spv-006': [
    { investorName: 'MetLife Insurance', investorType: 'Insurance Company', commitmentAmount: 300_000_000, ownershipPercentage: 14.0 },
    { investorName: 'Harvard Endowment', investorType: 'Endowment', commitmentAmount: 250_000_000, ownershipPercentage: 11.5 },
    { investorName: 'GIC Singapore', investorType: 'Sovereign Wealth Fund', commitmentAmount: 350_000_000, ownershipPercentage: 16.0 },
  ],
  'spv-007': [
    { investorName: 'Rockefeller Family Office', investorType: 'Family Office', commitmentAmount: 150_000_000, ownershipPercentage: 7.5 },
    { investorName: 'CalPERS', investorType: 'Pension Fund', commitmentAmount: 400_000_000, ownershipPercentage: 20.0 },
    { investorName: "Ontario Teachers'", investorType: 'Pension Fund', commitmentAmount: 320_000_000, ownershipPercentage: 16.0 },
  ],
};

// ─── Mock Allocation History Data ────────────────────────────────────────────

interface AllocationHistoryEntry {
  allocationPeriod: string;
  allocationType: string;
  totalAllocatedAmount: number;
  status: string;
}

const spvAllocationHistoryMap: Record<string, AllocationHistoryEntry[]> = {
  'spv-001': [
    { allocationPeriod: '2024-11', allocationType: 'Blocker Allocation', totalAllocatedAmount: 85_000_000, status: 'Crystallized' },
    { allocationPeriod: '2024-12', allocationType: 'Deal Allocation', totalAllocatedAmount: 120_000_000, status: 'Crystallized' },
    { allocationPeriod: '2025-01', allocationType: 'Investor Allocation', totalAllocatedAmount: 95_000_000, status: 'Draft' },
  ],
  'spv-002': [
    { allocationPeriod: '2024-11', allocationType: 'Blocker Allocation', totalAllocatedAmount: 72_000_000, status: 'Crystallized' },
    { allocationPeriod: '2024-12', allocationType: 'Deal Allocation', totalAllocatedAmount: 98_000_000, status: 'Approved' },
    { allocationPeriod: '2025-01', allocationType: 'Investor Allocation', totalAllocatedAmount: 88_000_000, status: 'Draft' },
  ],
  'spv-003': [
    { allocationPeriod: '2024-10', allocationType: 'Blocker Allocation', totalAllocatedAmount: 110_000_000, status: 'Crystallized' },
    { allocationPeriod: '2024-11', allocationType: 'Deal Allocation', totalAllocatedAmount: 145_000_000, status: 'Crystallized' },
    { allocationPeriod: '2024-12', allocationType: 'Investor Allocation', totalAllocatedAmount: 130_000_000, status: 'Crystallized' },
  ],
  'spv-004': [
    { allocationPeriod: '2024-11', allocationType: 'Deal Allocation', totalAllocatedAmount: 65_000_000, status: 'Crystallized' },
    { allocationPeriod: '2024-12', allocationType: 'Investor Allocation', totalAllocatedAmount: 75_000_000, status: 'Approved' },
    { allocationPeriod: '2025-01', allocationType: 'Blocker Allocation', totalAllocatedAmount: 58_000_000, status: 'Submitted' },
  ],
  'spv-005': [
    { allocationPeriod: '2024-10', allocationType: 'Blocker Allocation', totalAllocatedAmount: 92_000_000, status: 'Crystallized' },
    { allocationPeriod: '2024-11', allocationType: 'Deal Allocation', totalAllocatedAmount: 108_000_000, status: 'Crystallized' },
    { allocationPeriod: '2024-12', allocationType: 'Investor Allocation', totalAllocatedAmount: 101_000_000, status: 'Approved' },
  ],
  'spv-006': [
    { allocationPeriod: '2024-12', allocationType: 'Blocker Allocation', totalAllocatedAmount: 45_000_000, status: 'Crystallized' },
    { allocationPeriod: '2025-01', allocationType: 'Deal Allocation', totalAllocatedAmount: 52_000_000, status: 'Draft' },
  ],
  'spv-007': [
    { allocationPeriod: '2024-12', allocationType: 'Blocker Allocation', totalAllocatedAmount: 38_000_000, status: 'Crystallized' },
    { allocationPeriod: '2025-01', allocationType: 'Deal Allocation', totalAllocatedAmount: 42_000_000, status: 'Submitted' },
  ],
};

// ─── Column Definitions ──────────────────────────────────────────────────────

const spvTableColumns: ColumnDef[] = [
  { key: 'id', label: 'SPV ID', sortable: true },
  { key: 'name', label: 'SPV Name', sortable: true },
  { key: 'type', label: 'SPV Type', sortable: true },
  { key: 'jurisdiction', label: 'Jurisdiction', sortable: true },
  { key: 'formationDate', label: 'Formation Date', sortable: true, format: 'date' },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'fundAssociation', label: 'Associated Fund', sortable: true },
];

const investorColumns: ColumnDef[] = [
  { key: 'investorName', label: 'Investor Name', sortable: false },
  { key: 'investorType', label: 'Investor Type', sortable: false },
  { key: 'commitmentAmount', label: 'Commitment Amount', sortable: false, format: 'currency' },
  { key: 'ownershipPercentage', label: 'Ownership Percentage', sortable: false, format: 'percentage' },
];

const allocationHistoryColumns: ColumnDef[] = [
  { key: 'allocationPeriod', label: 'Allocation Period', sortable: false },
  { key: 'allocationType', label: 'Allocation Type', sortable: false },
  { key: 'totalAllocatedAmount', label: 'Total Allocated Amount', sortable: false, format: 'currency' },
  { key: 'status', label: 'Status', sortable: false },
];

// ─── Control Configurations ──────────────────────────────────────────────────

const filterControls: ControlConfig[] = [
  {
    type: 'text',
    field: 'search',
    label: 'Search',
    placeholder: 'Search SPVs...',
  },
  {
    type: 'dropdown',
    field: 'fund',
    label: 'Filter by Fund',
    placeholder: 'All Funds',
    options: [
      { value: 'Blackstone Real Estate Partners X', label: 'Blackstone Real Estate Partners X' },
      { value: 'Blackstone Capital Partners VIII', label: 'Blackstone Capital Partners VIII' },
      { value: 'Blackstone Credit Partners III', label: 'Blackstone Credit Partners III' },
    ],
  },
  {
    type: 'dropdown',
    field: 'jurisdiction',
    label: 'Filter by Jurisdiction',
    placeholder: 'All Jurisdictions',
    options: [
      { value: 'Cayman Islands', label: 'Cayman Islands' },
      { value: 'Delaware', label: 'Delaware' },
      { value: 'Luxembourg', label: 'Luxembourg' },
      { value: 'British Virgin Islands', label: 'British Virgin Islands' },
    ],
  },
];

// ─── Component ───────────────────────────────────────────────────────────────

export default function ViewSPVDetails() {
  const { state } = useAppState();
  const { spvs } = state;

  const [filterValues, setFilterValues] = useState<Record<string, string>>({
    search: '',
    fund: '',
    jurisdiction: '',
  });
  const [selectedRowIndex, setSelectedRowIndex] = useState<number | null>(null);
  const [selectedSPV, setSelectedSPV] = useState<SPV | null>(null);

  // Filter SPVs based on control values
  const filteredSPVs = useMemo(() => {
    return spvs.filter((spv) => {
      // Text search filter
      if (filterValues.search) {
        const searchLower = filterValues.search.toLowerCase();
        const matchesSearch =
          spv.name.toLowerCase().includes(searchLower) ||
          spv.id.toLowerCase().includes(searchLower) ||
          spv.type.toLowerCase().includes(searchLower) ||
          spv.jurisdiction.toLowerCase().includes(searchLower) ||
          spv.fundAssociation.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }

      // Fund filter
      if (filterValues.fund && spv.fundAssociation !== filterValues.fund) {
        return false;
      }

      // Jurisdiction filter
      if (filterValues.jurisdiction && spv.jurisdiction !== filterValues.jurisdiction) {
        return false;
      }

      return true;
    });
  }, [spvs, filterValues]);

  const handleFilterChange = (field: string, value: string) => {
    setFilterValues((prev) => ({ ...prev, [field]: value }));
    // Reset selection when filters change
    setSelectedRowIndex(null);
    setSelectedSPV(null);
  };

  const handleRowClick = (row: Record<string, any>, index: number) => {
    const spv = filteredSPVs[index];
    if (spv) {
      setSelectedRowIndex(index);
      setSelectedSPV(spv);
    }
  };

  const handleCloseDetail = () => {
    setSelectedRowIndex(null);
    setSelectedSPV(null);
  };

  // Build detail panel fields for selected SPV
  const detailFields: DetailField[] = selectedSPV
    ? [
        { label: 'SPV ID', value: selectedSPV.id },
        { label: 'SPV Name', value: selectedSPV.name },
        { label: 'SPV Type', value: selectedSPV.type },
        { label: 'Jurisdiction', value: selectedSPV.jurisdiction },
        { label: 'Formation Date', value: selectedSPV.formationDate, format: 'date' },
        { label: 'Status', value: selectedSPV.status },
        { label: 'Managing Entity', value: selectedSPV.managingEntity },
        { label: 'Fund Association', value: selectedSPV.fundAssociation },
        { label: 'Purpose Description', value: selectedSPV.purposeDescription },
      ]
    : [];

  // Get investor data and allocation history for selected SPV
  const selectedInvestors = selectedSPV ? (spvInvestorMap[selectedSPV.id] || []) : [];
  const selectedAllocationHistory = selectedSPV ? (spvAllocationHistoryMap[selectedSPV.id] || []) : [];

  return (
    <div className="flex h-full">
      {/* Main content area */}
      <div className={`flex-1 flex flex-col overflow-hidden ${selectedSPV ? 'mr-0' : ''}`}>
        {/* ControlBar for filtering */}
        <ControlBar
          controls={filterControls}
          values={filterValues}
          onChange={handleFilterChange}
        />

        {/* DataTable with SPVs */}
        <div className="flex-1 overflow-auto p-4">
          <DataTable
            columns={spvTableColumns}
            data={filteredSPVs}
            onRowClick={handleRowClick}
            selectedRowIndex={selectedRowIndex ?? undefined}
          />
        </div>
      </div>

      {/* Detail Panel */}
      {selectedSPV && (
        <DetailPanel
          title={selectedSPV.name}
          fields={detailFields}
          onClose={handleCloseDetail}
        >
          {/* Investor List */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Investors</h3>
            <DataTable
              columns={investorColumns}
              data={selectedInvestors}
            />
          </div>

          {/* Allocation History */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Allocation History</h3>
            <DataTable
              columns={allocationHistoryColumns}
              data={selectedAllocationHistory}
            />
          </div>
        </DetailPanel>
      )}
    </div>
  );
}
