'use client';

/**
 * Application state management using React Context + useReducer.
 * Provides centralized state for navigation, allocations, workflow gating, and audit trail.
 */

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { AppState, AppAction } from '@/types/state';
import { BlockerEntity, AuditEntry, Deal, Investor } from '@/types/index';
import { blockerEntities } from '@/data/blockers';
import { deals } from '@/data/deals';
import { investors } from '@/data/investors';
import { spvs } from '@/data/spvs';
import { spvRequests } from '@/data/spvRequests';
import { auditTrail } from '@/data/auditTrail';

// ─── Initial State ───────────────────────────────────────────────────────────

const initialState: AppState = {
  activeWorkbookId: 'spv-setup',
  activeTabByWorkbook: {
    'spv-setup': 'add-new-spv',
    'blocker-allocation': 'report-ingestion',
    'deal-allocation': 'report-ingestion',
    'investor-allocation': 'report-ingestion',
  },
  selectedPeriod: '2025-01',
  blockerEntities: [...blockerEntities],
  blockerAuditTrail: [...auditTrail],
  deals: [...deals],
  dealAuditTrail: [],
  investors: [...investors],
  investorAuditTrail: [],
  spvs: [...spvs],
  spvRequests: [...spvRequests],
  blockersCrystallizedCount: 0,
  allDealsCrystallized: false,
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Generate a unique audit entry ID */
function generateAuditId(trail: AuditEntry[]): string {
  return `audit-${String(trail.length + 1).padStart(3, '0')}-${Date.now()}`;
}

/** Create an audit entry */
function createAuditEntry(
  trail: AuditEntry[],
  entityName: string,
  fieldChanged: string,
  oldValue: string,
  newValue: string,
  actionType: AuditEntry['actionType'],
  user: string = 'Analyst'
): AuditEntry {
  return {
    id: generateAuditId(trail),
    timestamp: new Date().toISOString(),
    user,
    entityName,
    fieldChanged,
    oldValue,
    newValue,
    actionType,
  };
}

/** First tab ID for each workbook */
const firstTabByWorkbook: Record<string, string> = {
  'spv-setup': 'add-new-spv',
  'blocker-allocation': 'report-ingestion',
  'deal-allocation': 'report-ingestion',
  'investor-allocation': 'report-ingestion',
};

// ─── Reducer ─────────────────────────────────────────────────────────────────

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    // ─── Navigation ────────────────────────────────────────────────────────
    case 'SWITCH_WORKBOOK': {
      const { workbookId } = action.payload;
      return {
        ...state,
        activeWorkbookId: workbookId,
        activeTabByWorkbook: {
          ...state.activeTabByWorkbook,
          [workbookId]: firstTabByWorkbook[workbookId] || state.activeTabByWorkbook[workbookId],
        },
      };
    }

    case 'SWITCH_TAB': {
      const { workbookId, tabId } = action.payload;
      return {
        ...state,
        activeTabByWorkbook: {
          ...state.activeTabByWorkbook,
          [workbookId]: tabId,
        },
      };
    }

    case 'SET_PERIOD': {
      return {
        ...state,
        selectedPeriod: action.payload.period,
      };
    }

    // ─── Blocker Actions ───────────────────────────────────────────────────
    case 'UPDATE_BLOCKER_ALLOCATION': {
      const { blockerId, investorId, percentage } = action.payload;
      const blockerIndex = state.blockerEntities.findIndex((b) => b.id === blockerId);
      if (blockerIndex === -1) return state;

      const blocker = state.blockerEntities[blockerIndex];

      // Crystallization lock: no-op if crystallized
      if (blocker.allocationStatus === 'Crystallized') return state;

      const investorIndex = blocker.investors.findIndex((inv) => inv.investorId === investorId);
      if (investorIndex === -1) return state;

      const oldPercentage = blocker.investors[investorIndex].allocationPercentage;
      const newInvestors = [...blocker.investors];
      newInvestors[investorIndex] = {
        ...newInvestors[investorIndex],
        allocationPercentage: percentage,
        allocatedAmount: Math.round(blocker.allocatedAmount * (percentage / 100) * 100) / 100,
      };

      const updatedBlockers = [...state.blockerEntities];
      updatedBlockers[blockerIndex] = { ...blocker, investors: newInvestors };

      const auditEntry = createAuditEntry(
        state.blockerAuditTrail,
        blocker.name,
        `${newInvestors[investorIndex].investorName} allocation`,
        `${oldPercentage.toFixed(2)}%`,
        `${percentage.toFixed(2)}%`,
        'Update'
      );

      return {
        ...state,
        blockerEntities: updatedBlockers,
        blockerAuditTrail: [...state.blockerAuditTrail, auditEntry],
      };
    }

    case 'SUBMIT_BLOCKER': {
      const { blockerId } = action.payload;
      const blockerIndex = state.blockerEntities.findIndex((b) => b.id === blockerId);
      if (blockerIndex === -1) return state;

      const blocker = state.blockerEntities[blockerIndex];

      // Only Draft can be submitted
      if (blocker.allocationStatus !== 'Draft') return state;

      const updatedBlockers = [...state.blockerEntities];
      updatedBlockers[blockerIndex] = { ...blocker, allocationStatus: 'Submitted' };

      const auditEntry = createAuditEntry(
        state.blockerAuditTrail,
        blocker.name,
        'allocationStatus',
        'Draft',
        'Submitted',
        'Submit'
      );

      return {
        ...state,
        blockerEntities: updatedBlockers,
        blockerAuditTrail: [...state.blockerAuditTrail, auditEntry],
      };
    }

    case 'APPROVE_BLOCKER': {
      const { blockerId } = action.payload;
      const blockerIndex = state.blockerEntities.findIndex((b) => b.id === blockerId);
      if (blockerIndex === -1) return state;

      const blocker = state.blockerEntities[blockerIndex];

      // Only Submitted can be approved
      if (blocker.allocationStatus !== 'Submitted') return state;

      // Approve + Crystallize in one step
      const updatedBlockers = [...state.blockerEntities];
      updatedBlockers[blockerIndex] = { ...blocker, allocationStatus: 'Crystallized' };

      const auditEntry = createAuditEntry(
        state.blockerAuditTrail,
        blocker.name,
        'allocationStatus',
        'Submitted',
        'Crystallized',
        'Approve',
        'System'
      );

      return {
        ...state,
        blockerEntities: updatedBlockers,
        blockerAuditTrail: [...state.blockerAuditTrail, auditEntry],
        blockersCrystallizedCount: state.blockersCrystallizedCount + 1,
      };
    }

    case 'REJECT_BLOCKER': {
      const { blockerId, comment } = action.payload;
      const blockerIndex = state.blockerEntities.findIndex((b) => b.id === blockerId);
      if (blockerIndex === -1) return state;

      const blocker = state.blockerEntities[blockerIndex];

      // Only Submitted can be rejected
      if (blocker.allocationStatus !== 'Submitted') return state;

      const updatedBlockers = [...state.blockerEntities];
      updatedBlockers[blockerIndex] = { ...blocker, allocationStatus: 'Draft' };

      const auditEntry = createAuditEntry(
        state.blockerAuditTrail,
        blocker.name,
        'allocationStatus',
        'Submitted',
        `Draft (Rejected: ${comment})`,
        'Reject',
        'System'
      );

      return {
        ...state,
        blockerEntities: updatedBlockers,
        blockerAuditTrail: [...state.blockerAuditTrail, auditEntry],
      };
    }

    case 'CRYSTALLIZE_BLOCKER': {
      const { blockerId } = action.payload;
      const blockerIndex = state.blockerEntities.findIndex((b) => b.id === blockerId);
      if (blockerIndex === -1) return state;

      const blocker = state.blockerEntities[blockerIndex];

      // Already crystallized — no-op
      if (blocker.allocationStatus === 'Crystallized') return state;

      const updatedBlockers = [...state.blockerEntities];
      updatedBlockers[blockerIndex] = { ...blocker, allocationStatus: 'Crystallized' };

      const auditEntry = createAuditEntry(
        state.blockerAuditTrail,
        blocker.name,
        'allocationStatus',
        blocker.allocationStatus,
        'Crystallized',
        'Crystallize',
        'System'
      );

      return {
        ...state,
        blockerEntities: updatedBlockers,
        blockerAuditTrail: [...state.blockerAuditTrail, auditEntry],
        blockersCrystallizedCount: state.blockersCrystallizedCount + 1,
      };
    }

    case 'REOPEN_BLOCKER': {
      const { blockerId } = action.payload;
      const blockerIndex = state.blockerEntities.findIndex((b) => b.id === blockerId);
      if (blockerIndex === -1) return state;

      const blocker = state.blockerEntities[blockerIndex];

      // Only Crystallized can be reopened
      if (blocker.allocationStatus !== 'Crystallized') return state;

      const updatedBlockers = [...state.blockerEntities];
      updatedBlockers[blockerIndex] = { ...blocker, allocationStatus: 'Draft' };

      const auditEntry = createAuditEntry(
        state.blockerAuditTrail,
        blocker.name,
        'allocationStatus',
        'Crystallized',
        'Draft',
        'Reopen'
      );

      return {
        ...state,
        blockerEntities: updatedBlockers,
        blockerAuditTrail: [...state.blockerAuditTrail, auditEntry],
        blockersCrystallizedCount: Math.max(0, state.blockersCrystallizedCount - 1),
      };
    }

    // ─── Deal Actions ──────────────────────────────────────────────────────
    case 'UPDATE_DEAL_ALLOCATION': {
      const { dealId, entityId, percentage } = action.payload;
      const dealIndex = state.deals.findIndex((d) => d.id === dealId);
      if (dealIndex === -1) return state;

      const deal = state.deals[dealIndex];

      // Crystallization lock
      if (deal.allocationStatus === 'Crystallized') return state;

      const entityIndex = deal.entities.findIndex((e) => e.entityId === entityId);
      if (entityIndex === -1) return state;

      const oldPercentage = deal.entities[entityIndex].allocationPercentage;
      const newEntities = [...deal.entities];
      newEntities[entityIndex] = {
        ...newEntities[entityIndex],
        allocationPercentage: percentage,
        allocatedAmount: Math.round(deal.totalDealSize * (percentage / 100) * 100) / 100,
      };

      // Recalculate total allocation percentage
      const allocationPercentageTotal = newEntities.reduce(
        (sum, e) => sum + e.allocationPercentage,
        0
      );

      const updatedDeals = [...state.deals];
      updatedDeals[dealIndex] = {
        ...deal,
        entities: newEntities,
        allocationPercentageTotal: Math.round(allocationPercentageTotal * 100) / 100,
      };

      const auditEntry = createAuditEntry(
        state.dealAuditTrail,
        deal.name,
        `${newEntities[entityIndex].entityName} allocation`,
        `${oldPercentage.toFixed(2)}%`,
        `${percentage.toFixed(2)}%`,
        'Update'
      );

      return {
        ...state,
        deals: updatedDeals,
        dealAuditTrail: [...state.dealAuditTrail, auditEntry],
      };
    }

    case 'SUBMIT_DEAL': {
      const { dealId } = action.payload;
      const dealIndex = state.deals.findIndex((d) => d.id === dealId);
      if (dealIndex === -1) return state;

      const deal = state.deals[dealIndex];
      if (deal.allocationStatus !== 'Draft') return state;

      const updatedDeals = [...state.deals];
      updatedDeals[dealIndex] = { ...deal, allocationStatus: 'Submitted' };

      const auditEntry = createAuditEntry(
        state.dealAuditTrail,
        deal.name,
        'allocationStatus',
        'Draft',
        'Submitted',
        'Submit'
      );

      return {
        ...state,
        deals: updatedDeals,
        dealAuditTrail: [...state.dealAuditTrail, auditEntry],
      };
    }

    case 'APPROVE_DEAL': {
      const { dealId } = action.payload;
      const dealIndex = state.deals.findIndex((d) => d.id === dealId);
      if (dealIndex === -1) return state;

      const deal = state.deals[dealIndex];
      if (deal.allocationStatus !== 'Submitted') return state;

      // Approve + Crystallize in one step
      const updatedDeals = [...state.deals];
      updatedDeals[dealIndex] = { ...deal, allocationStatus: 'Crystallized' };

      const auditEntry = createAuditEntry(
        state.dealAuditTrail,
        deal.name,
        'allocationStatus',
        'Submitted',
        'Crystallized',
        'Approve',
        'System'
      );

      // Check if all deals are now crystallized
      const allCrystallized = updatedDeals.every(
        (d) => d.allocationStatus === 'Crystallized'
      );

      return {
        ...state,
        deals: updatedDeals,
        dealAuditTrail: [...state.dealAuditTrail, auditEntry],
        allDealsCrystallized: allCrystallized,
      };
    }

    case 'REJECT_DEAL': {
      const { dealId, comment } = action.payload;
      const dealIndex = state.deals.findIndex((d) => d.id === dealId);
      if (dealIndex === -1) return state;

      const deal = state.deals[dealIndex];
      if (deal.allocationStatus !== 'Submitted') return state;

      const updatedDeals = [...state.deals];
      updatedDeals[dealIndex] = { ...deal, allocationStatus: 'Draft' };

      const auditEntry = createAuditEntry(
        state.dealAuditTrail,
        deal.name,
        'allocationStatus',
        'Submitted',
        `Draft (Rejected: ${comment})`,
        'Reject',
        'System'
      );

      return {
        ...state,
        deals: updatedDeals,
        dealAuditTrail: [...state.dealAuditTrail, auditEntry],
      };
    }

    case 'CRYSTALLIZE_DEAL': {
      const { dealId } = action.payload;
      const dealIndex = state.deals.findIndex((d) => d.id === dealId);
      if (dealIndex === -1) return state;

      const deal = state.deals[dealIndex];
      if (deal.allocationStatus === 'Crystallized') return state;

      const updatedDeals = [...state.deals];
      updatedDeals[dealIndex] = { ...deal, allocationStatus: 'Crystallized' };

      const auditEntry = createAuditEntry(
        state.dealAuditTrail,
        deal.name,
        'allocationStatus',
        deal.allocationStatus,
        'Crystallized',
        'Crystallize',
        'System'
      );

      const allCrystallized = updatedDeals.every(
        (d) => d.allocationStatus === 'Crystallized'
      );

      return {
        ...state,
        deals: updatedDeals,
        dealAuditTrail: [...state.dealAuditTrail, auditEntry],
        allDealsCrystallized: allCrystallized,
      };
    }

    case 'REOPEN_DEAL': {
      const { dealId } = action.payload;
      const dealIndex = state.deals.findIndex((d) => d.id === dealId);
      if (dealIndex === -1) return state;

      const deal = state.deals[dealIndex];
      if (deal.allocationStatus !== 'Crystallized') return state;

      const updatedDeals = [...state.deals];
      updatedDeals[dealIndex] = { ...deal, allocationStatus: 'Draft' };

      const auditEntry = createAuditEntry(
        state.dealAuditTrail,
        deal.name,
        'allocationStatus',
        'Crystallized',
        'Draft',
        'Reopen'
      );

      return {
        ...state,
        deals: updatedDeals,
        dealAuditTrail: [...state.dealAuditTrail, auditEntry],
        allDealsCrystallized: false,
      };
    }

    // ─── Investor Actions ──────────────────────────────────────────────────
    case 'UPDATE_INVESTOR_ALLOCATION': {
      const { investorId, allocationIndex, percentage } = action.payload;
      const invIndex = state.investors.findIndex((i) => i.id === investorId);
      if (invIndex === -1) return state;

      const investor = state.investors[invIndex];

      // Crystallization lock
      if (investor.allocationStatus === 'Crystallized') return state;

      if (allocationIndex < 0 || allocationIndex >= investor.allocations.length) return state;

      const oldPercentage = investor.allocations[allocationIndex].allocationPercentage;
      const allocation = investor.allocations[allocationIndex];
      const newAllocations = [...investor.allocations];
      newAllocations[allocationIndex] = {
        ...allocation,
        allocationPercentage: percentage,
        allocatedAmount: Math.round(investor.totalCommitment * (percentage / 100) * 100) / 100,
      };

      const updatedInvestors = [...state.investors];
      updatedInvestors[invIndex] = { ...investor, allocations: newAllocations };

      const auditEntry = createAuditEntry(
        state.investorAuditTrail,
        investor.name,
        `${allocation.spvName} / ${allocation.dealName} allocation`,
        `${oldPercentage.toFixed(2)}%`,
        `${percentage.toFixed(2)}%`,
        'Update'
      );

      return {
        ...state,
        investors: updatedInvestors,
        investorAuditTrail: [...state.investorAuditTrail, auditEntry],
      };
    }

    case 'SUBMIT_INVESTOR': {
      const { investorId } = action.payload;
      const invIndex = state.investors.findIndex((i) => i.id === investorId);
      if (invIndex === -1) return state;

      const investor = state.investors[invIndex];
      if (investor.allocationStatus !== 'Draft') return state;

      const updatedInvestors = [...state.investors];
      updatedInvestors[invIndex] = { ...investor, allocationStatus: 'Submitted' };

      const auditEntry = createAuditEntry(
        state.investorAuditTrail,
        investor.name,
        'allocationStatus',
        'Draft',
        'Submitted',
        'Submit'
      );

      return {
        ...state,
        investors: updatedInvestors,
        investorAuditTrail: [...state.investorAuditTrail, auditEntry],
      };
    }

    case 'APPROVE_INVESTOR': {
      const { investorId } = action.payload;
      const invIndex = state.investors.findIndex((i) => i.id === investorId);
      if (invIndex === -1) return state;

      const investor = state.investors[invIndex];
      if (investor.allocationStatus !== 'Submitted') return state;

      // Approve + Crystallize in one step
      const updatedInvestors = [...state.investors];
      updatedInvestors[invIndex] = { ...investor, allocationStatus: 'Crystallized' };

      const auditEntry = createAuditEntry(
        state.investorAuditTrail,
        investor.name,
        'allocationStatus',
        'Submitted',
        'Crystallized',
        'Approve',
        'System'
      );

      return {
        ...state,
        investors: updatedInvestors,
        investorAuditTrail: [...state.investorAuditTrail, auditEntry],
      };
    }

    case 'REJECT_INVESTOR': {
      const { investorId, comment } = action.payload;
      const invIndex = state.investors.findIndex((i) => i.id === investorId);
      if (invIndex === -1) return state;

      const investor = state.investors[invIndex];
      if (investor.allocationStatus !== 'Submitted') return state;

      const updatedInvestors = [...state.investors];
      updatedInvestors[invIndex] = { ...investor, allocationStatus: 'Draft' };

      const auditEntry = createAuditEntry(
        state.investorAuditTrail,
        investor.name,
        'allocationStatus',
        'Submitted',
        `Draft (Rejected: ${comment})`,
        'Reject',
        'System'
      );

      return {
        ...state,
        investors: updatedInvestors,
        investorAuditTrail: [...state.investorAuditTrail, auditEntry],
      };
    }

    case 'CRYSTALLIZE_INVESTOR': {
      const { investorId } = action.payload;
      const invIndex = state.investors.findIndex((i) => i.id === investorId);
      if (invIndex === -1) return state;

      const investor = state.investors[invIndex];
      if (investor.allocationStatus === 'Crystallized') return state;

      const updatedInvestors = [...state.investors];
      updatedInvestors[invIndex] = { ...investor, allocationStatus: 'Crystallized' };

      const auditEntry = createAuditEntry(
        state.investorAuditTrail,
        investor.name,
        'allocationStatus',
        investor.allocationStatus,
        'Crystallized',
        'Crystallize',
        'System'
      );

      return {
        ...state,
        investors: updatedInvestors,
        investorAuditTrail: [...state.investorAuditTrail, auditEntry],
      };
    }

    case 'REOPEN_INVESTOR': {
      const { investorId } = action.payload;
      const invIndex = state.investors.findIndex((i) => i.id === investorId);
      if (invIndex === -1) return state;

      const investor = state.investors[invIndex];
      if (investor.allocationStatus !== 'Crystallized') return state;

      const updatedInvestors = [...state.investors];
      updatedInvestors[invIndex] = { ...investor, allocationStatus: 'Draft' };

      const auditEntry = createAuditEntry(
        state.investorAuditTrail,
        investor.name,
        'allocationStatus',
        'Crystallized',
        'Draft',
        'Reopen'
      );

      return {
        ...state,
        investors: updatedInvestors,
        investorAuditTrail: [...state.investorAuditTrail, auditEntry],
      };
    }

    // ─── SPV Request Actions ───────────────────────────────────────────────
    case 'SUBMIT_SPV_REQUEST': {
      const newRequest = action.payload;
      const newId = `req-${String(state.spvRequests.length + 1).padStart(3, '0')}-${Date.now()}`;

      const request = {
        ...newRequest,
        id: newId,
        status: 'Pending Approval' as const,
        requestDate: new Date().toISOString().split('T')[0],
      };

      const auditEntry = createAuditEntry(
        state.blockerAuditTrail,
        newRequest.spvName,
        'status',
        '',
        'Pending Approval',
        'Create'
      );

      return {
        ...state,
        spvRequests: [...state.spvRequests, request],
        blockerAuditTrail: [...state.blockerAuditTrail, auditEntry],
      };
    }

    case 'APPROVE_SPV_REQUEST': {
      const { requestId } = action.payload;
      const reqIndex = state.spvRequests.findIndex((r) => r.id === requestId);
      if (reqIndex === -1) return state;

      const request = state.spvRequests[reqIndex];
      if (request.status !== 'Pending Approval') return state;

      const updatedRequests = [...state.spvRequests];
      updatedRequests[reqIndex] = { ...request, status: 'Approved' };

      const auditEntry = createAuditEntry(
        state.blockerAuditTrail,
        request.spvName,
        'status',
        'Pending Approval',
        'Approved',
        'Approve',
        'System'
      );

      return {
        ...state,
        spvRequests: updatedRequests,
        blockerAuditTrail: [...state.blockerAuditTrail, auditEntry],
      };
    }

    case 'REJECT_SPV_REQUEST': {
      const { requestId, reason } = action.payload;
      const reqIndex = state.spvRequests.findIndex((r) => r.id === requestId);
      if (reqIndex === -1) return state;

      const request = state.spvRequests[reqIndex];
      if (request.status !== 'Pending Approval') return state;

      const updatedRequests = [...state.spvRequests];
      updatedRequests[reqIndex] = {
        ...request,
        status: 'Rejected',
        rejectionReason: reason,
      };

      const auditEntry = createAuditEntry(
        state.blockerAuditTrail,
        request.spvName,
        'status',
        'Pending Approval',
        'Rejected',
        'Reject',
        'System'
      );

      return {
        ...state,
        spvRequests: updatedRequests,
        blockerAuditTrail: [...state.blockerAuditTrail, auditEntry],
      };
    }

    default:
      return state;
  }
}

// ─── Context ─────────────────────────────────────────────────────────────────

interface AppStateContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

const AppStateContext = createContext<AppStateContextValue | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────────────────────

interface AppStateProviderProps {
  children: ReactNode;
}

export function AppStateProvider({ children }: AppStateProviderProps) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppStateContext.Provider value={{ state, dispatch }}>
      {children}
    </AppStateContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useAppState(): AppStateContextValue {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
}

// Export reducer for testing
export { appReducer, initialState };
