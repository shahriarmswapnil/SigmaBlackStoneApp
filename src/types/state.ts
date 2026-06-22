/**
 * Application state interface and action type definitions for React Context state management.
 */

import {
  BlockerEntity,
  AuditEntry,
  Deal,
  Investor,
  SPV,
  SPVRequest,
} from './index';

/** Root application state shape */
export interface AppState {
  // Navigation
  activeWorkbookId: string;
  activeTabByWorkbook: Record<string, string>;

  // Allocation period
  selectedPeriod: string; // "YYYY-MM"

  // Blocker allocations
  blockerEntities: BlockerEntity[];
  blockerAuditTrail: AuditEntry[];

  // Deal allocations
  deals: Deal[];
  dealAuditTrail: AuditEntry[];

  // Investor allocations
  investors: Investor[];
  investorAuditTrail: AuditEntry[];

  // SPV management
  spvs: SPV[];
  spvRequests: SPVRequest[];

  // Workflow gating
  blockersCrystallizedCount: number;
  allDealsCrystallized: boolean;
}

/** Navigation actions */
export type NavigationAction =
  | { type: 'SWITCH_WORKBOOK'; payload: { workbookId: string } }
  | { type: 'SWITCH_TAB'; payload: { workbookId: string; tabId: string } }
  | { type: 'SET_PERIOD'; payload: { period: string } };

/** Blocker allocation actions */
export type BlockerAction =
  | { type: 'UPDATE_BLOCKER_ALLOCATION'; payload: { blockerId: string; investorId: string; percentage: number } }
  | { type: 'SUBMIT_BLOCKER'; payload: { blockerId: string } }
  | { type: 'APPROVE_BLOCKER'; payload: { blockerId: string } }
  | { type: 'REJECT_BLOCKER'; payload: { blockerId: string; comment: string } }
  | { type: 'CRYSTALLIZE_BLOCKER'; payload: { blockerId: string } }
  | { type: 'REOPEN_BLOCKER'; payload: { blockerId: string } };

/** Deal allocation actions */
export type DealAction =
  | { type: 'UPDATE_DEAL_ALLOCATION'; payload: { dealId: string; entityId: string; percentage: number } }
  | { type: 'SUBMIT_DEAL'; payload: { dealId: string } }
  | { type: 'APPROVE_DEAL'; payload: { dealId: string } }
  | { type: 'REJECT_DEAL'; payload: { dealId: string; comment: string } }
  | { type: 'CRYSTALLIZE_DEAL'; payload: { dealId: string } }
  | { type: 'REOPEN_DEAL'; payload: { dealId: string } };

/** Investor allocation actions */
export type InvestorAction =
  | { type: 'UPDATE_INVESTOR_ALLOCATION'; payload: { investorId: string; allocationIndex: number; percentage: number } }
  | { type: 'SUBMIT_INVESTOR'; payload: { investorId: string } }
  | { type: 'APPROVE_INVESTOR'; payload: { investorId: string } }
  | { type: 'REJECT_INVESTOR'; payload: { investorId: string; comment: string } }
  | { type: 'CRYSTALLIZE_INVESTOR'; payload: { investorId: string } }
  | { type: 'REOPEN_INVESTOR'; payload: { investorId: string } };

/** SPV request actions */
export type SPVRequestAction =
  | { type: 'SUBMIT_SPV_REQUEST'; payload: Omit<SPVRequest, 'id' | 'status' | 'requestDate' | 'rejectionReason'> }
  | { type: 'APPROVE_SPV_REQUEST'; payload: { requestId: string } }
  | { type: 'REJECT_SPV_REQUEST'; payload: { requestId: string; reason: string } };

/** Union of all application actions */
export type AppAction =
  | NavigationAction
  | BlockerAction
  | DealAction
  | InvestorAction
  | SPVRequestAction;
