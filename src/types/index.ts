/**
 * Core domain type definitions for the Sigma Investor Allocation Mockup.
 * These interfaces model SPVs, blocker entities, deals, investors,
 * audit trail entries, and SPV requests.
 */

/** Allocation lifecycle status */
export type AllocationStatus = 'Draft' | 'Submitted' | 'Approved' | 'Crystallized';

/** Special Purpose Vehicle */
export interface SPV {
  id: string;
  name: string;
  type: 'Holding Company' | 'Blocker Entity' | 'Feeder Fund' | 'Co-Investment Vehicle';
  jurisdiction: 'Cayman Islands' | 'Delaware' | 'Luxembourg' | 'British Virgin Islands';
  formationDate: string; // ISO date
  managingEntity: string;
  fundAssociation: string;
  purposeDescription: string;
  status: 'Active' | 'Pending' | 'Inactive';
}

/** Blocker entity with investor allocations */
export interface BlockerEntity {
  id: string;
  name: string;
  blockerType: string;
  underlyingSPV: string;
  slaDeadline: string; // ISO date
  allocationStatus: AllocationStatus;
  allocatedAmount: number;
  investors: BlockerInvestorAllocation[];
}

/** Individual investor allocation within a blocker entity */
export interface BlockerInvestorAllocation {
  investorId: string;
  investorName: string;
  allocationPercentage: number; // 0.00–100.00
  allocatedAmount: number;
}

/** Investment deal */
export interface Deal {
  id: string;
  name: string;
  assetClass: 'Real Estate' | 'Private Equity' | 'Credit';
  totalDealSize: number;
  closeDate: string; // ISO date
  allocationStatus: AllocationStatus;
  allocationPercentageTotal: number;
  entities: DealEntityAllocation[];
}

/** Entity allocation within a deal */
export interface DealEntityAllocation {
  entityId: string;
  entityName: string;
  entityType: string;
  allocationPercentage: number;
  allocatedAmount: number;
}

/** Investor record */
export interface Investor {
  id: string;
  name: string;
  type: 'Pension Fund' | 'Sovereign Wealth Fund' | 'Endowment' | 'Insurance Company' | 'Family Office' | 'Fund of Funds';
  totalCommitment: number;
  calledCapital: number;
  remainingCommitment: number;
  ownershipPercentage: number;
  allocationStatus: AllocationStatus;
  allocations: InvestorAllocationDetail[];
}

/** Investor allocation detail for a specific SPV/deal */
export interface InvestorAllocationDetail {
  spvName: string;
  dealName: string;
  allocationPercentage: number;
  allocatedAmount: number;
  status: AllocationStatus;
}

/** Audit trail entry recording a state change */
export interface AuditEntry {
  id: string;
  timestamp: string; // ISO datetime
  user: string;
  entityName: string;
  fieldChanged: string;
  oldValue: string;
  newValue: string;
  actionType: 'Create' | 'Update' | 'Submit' | 'Approve' | 'Reject' | 'Crystallize' | 'Reopen';
}

/** SPV setup request submitted for approval */
export interface SPVRequest {
  id: string;
  spvName: string;
  spvType: SPV['type'];
  jurisdiction: SPV['jurisdiction'];
  formationDate: string; // ISO date
  managingEntity: string;
  fundAssociation: string;
  purposeDescription: string;
  requestedBy: string;
  requestDate: string; // ISO date
  status: 'Pending Approval' | 'Approved' | 'Rejected';
  rejectionReason?: string;
}
