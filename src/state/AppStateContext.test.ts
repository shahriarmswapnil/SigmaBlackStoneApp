/**
 * Unit tests for AppStateContext reducer.
 * Covers navigation, blocker/deal/investor allocation workflows,
 * crystallization locking, and audit trail generation.
 */

import { describe, it, expect } from 'vitest';
import { appReducer, initialState } from './AppStateContext';
import { AppState, AppAction } from '@/types/state';

describe('appReducer', () => {
  // ─── Navigation ─────────────────────────────────────────────────────────

  describe('SWITCH_WORKBOOK', () => {
    it('switches active workbook and resets tab to first', () => {
      const state: AppState = {
        ...initialState,
        activeWorkbookId: 'spv-setup',
        activeTabByWorkbook: {
          ...initialState.activeTabByWorkbook,
          'blocker-allocation': 'approver-view',
        },
      };

      const result = appReducer(state, {
        type: 'SWITCH_WORKBOOK',
        payload: { workbookId: 'blocker-allocation' },
      });

      expect(result.activeWorkbookId).toBe('blocker-allocation');
      expect(result.activeTabByWorkbook['blocker-allocation']).toBe('report-ingestion');
    });
  });

  describe('SWITCH_TAB', () => {
    it('updates active tab for specified workbook', () => {
      const result = appReducer(initialState, {
        type: 'SWITCH_TAB',
        payload: { workbookId: 'blocker-allocation', tabId: 'approver-view' },
      });

      expect(result.activeTabByWorkbook['blocker-allocation']).toBe('approver-view');
      // Other workbooks unchanged
      expect(result.activeTabByWorkbook['spv-setup']).toBe('add-new-spv');
    });
  });

  describe('SET_PERIOD', () => {
    it('updates selected period', () => {
      const result = appReducer(initialState, {
        type: 'SET_PERIOD',
        payload: { period: '2025-03' },
      });

      expect(result.selectedPeriod).toBe('2025-03');
    });
  });

  // ─── Blocker Actions ────────────────────────────────────────────────────

  describe('UPDATE_BLOCKER_ALLOCATION', () => {
    it('updates investor allocation percentage and recalculates amount', () => {
      const result = appReducer(initialState, {
        type: 'UPDATE_BLOCKER_ALLOCATION',
        payload: { blockerId: 'blk-brep-01', investorId: 'inv-001', percentage: 30 },
      });

      const blocker = result.blockerEntities.find((b) => b.id === 'blk-brep-01')!;
      const investor = blocker.investors.find((i) => i.investorId === 'inv-001')!;
      expect(investor.allocationPercentage).toBe(30);
      expect(investor.allocatedAmount).toBe(
        Math.round(blocker.allocatedAmount * 0.3 * 100) / 100
      );
    });

    it('is a no-op for crystallized blocker', () => {
      // First crystallize a blocker
      let state = appReducer(initialState, {
        type: 'SUBMIT_BLOCKER',
        payload: { blockerId: 'blk-brep-01' },
      });
      state = appReducer(state, {
        type: 'APPROVE_BLOCKER',
        payload: { blockerId: 'blk-brep-01' },
      });

      const beforeUpdate = state.blockerEntities.find((b) => b.id === 'blk-brep-01')!;
      const result = appReducer(state, {
        type: 'UPDATE_BLOCKER_ALLOCATION',
        payload: { blockerId: 'blk-brep-01', investorId: 'inv-001', percentage: 99 },
      });

      const afterUpdate = result.blockerEntities.find((b) => b.id === 'blk-brep-01')!;
      expect(afterUpdate).toEqual(beforeUpdate);
    });

    it('appends an audit entry on update', () => {
      const result = appReducer(initialState, {
        type: 'UPDATE_BLOCKER_ALLOCATION',
        payload: { blockerId: 'blk-brep-01', investorId: 'inv-001', percentage: 30 },
      });

      const lastAudit = result.blockerAuditTrail[result.blockerAuditTrail.length - 1];
      expect(lastAudit.actionType).toBe('Update');
      expect(lastAudit.entityName).toBe('BREP X Blocker 1 LLC');
      expect(lastAudit.newValue).toBe('30.00%');
    });
  });

  describe('SUBMIT_BLOCKER', () => {
    it('changes status from Draft to Submitted', () => {
      const result = appReducer(initialState, {
        type: 'SUBMIT_BLOCKER',
        payload: { blockerId: 'blk-brep-01' },
      });

      const blocker = result.blockerEntities.find((b) => b.id === 'blk-brep-01')!;
      expect(blocker.allocationStatus).toBe('Submitted');
    });

    it('is a no-op if not Draft', () => {
      let state = appReducer(initialState, {
        type: 'SUBMIT_BLOCKER',
        payload: { blockerId: 'blk-brep-01' },
      });

      // Try to submit again (already Submitted)
      const result = appReducer(state, {
        type: 'SUBMIT_BLOCKER',
        payload: { blockerId: 'blk-brep-01' },
      });

      expect(result).toBe(state);
    });
  });

  describe('APPROVE_BLOCKER', () => {
    it('changes Submitted to Crystallized and increments count', () => {
      let state = appReducer(initialState, {
        type: 'SUBMIT_BLOCKER',
        payload: { blockerId: 'blk-brep-01' },
      });

      const result = appReducer(state, {
        type: 'APPROVE_BLOCKER',
        payload: { blockerId: 'blk-brep-01' },
      });

      const blocker = result.blockerEntities.find((b) => b.id === 'blk-brep-01')!;
      expect(blocker.allocationStatus).toBe('Crystallized');
      expect(result.blockersCrystallizedCount).toBe(1);
    });

    it('is a no-op if not Submitted', () => {
      const result = appReducer(initialState, {
        type: 'APPROVE_BLOCKER',
        payload: { blockerId: 'blk-brep-01' },
      });

      const blocker = result.blockerEntities.find((b) => b.id === 'blk-brep-01')!;
      expect(blocker.allocationStatus).toBe('Draft');
      expect(result.blockersCrystallizedCount).toBe(0);
    });
  });

  describe('REJECT_BLOCKER', () => {
    it('changes Submitted back to Draft with comment in audit', () => {
      let state = appReducer(initialState, {
        type: 'SUBMIT_BLOCKER',
        payload: { blockerId: 'blk-brep-01' },
      });

      const result = appReducer(state, {
        type: 'REJECT_BLOCKER',
        payload: { blockerId: 'blk-brep-01', comment: 'Needs review' },
      });

      const blocker = result.blockerEntities.find((b) => b.id === 'blk-brep-01')!;
      expect(blocker.allocationStatus).toBe('Draft');

      const lastAudit = result.blockerAuditTrail[result.blockerAuditTrail.length - 1];
      expect(lastAudit.actionType).toBe('Reject');
      expect(lastAudit.newValue).toContain('Needs review');
    });
  });

  describe('REOPEN_BLOCKER', () => {
    it('changes Crystallized back to Draft and decrements count', () => {
      let state = appReducer(initialState, {
        type: 'SUBMIT_BLOCKER',
        payload: { blockerId: 'blk-brep-01' },
      });
      state = appReducer(state, {
        type: 'APPROVE_BLOCKER',
        payload: { blockerId: 'blk-brep-01' },
      });

      expect(state.blockersCrystallizedCount).toBe(1);

      const result = appReducer(state, {
        type: 'REOPEN_BLOCKER',
        payload: { blockerId: 'blk-brep-01' },
      });

      const blocker = result.blockerEntities.find((b) => b.id === 'blk-brep-01')!;
      expect(blocker.allocationStatus).toBe('Draft');
      expect(result.blockersCrystallizedCount).toBe(0);
    });

    it('is a no-op if not Crystallized', () => {
      const result = appReducer(initialState, {
        type: 'REOPEN_BLOCKER',
        payload: { blockerId: 'blk-brep-01' },
      });

      const blocker = result.blockerEntities.find((b) => b.id === 'blk-brep-01')!;
      expect(blocker.allocationStatus).toBe('Draft');
    });
  });

  // ─── Deal Actions ───────────────────────────────────────────────────────

  describe('UPDATE_DEAL_ALLOCATION', () => {
    it('updates entity allocation and recalculates amount', () => {
      const result = appReducer(initialState, {
        type: 'UPDATE_DEAL_ALLOCATION',
        payload: { dealId: 'deal-001', entityId: 'spv-001', percentage: 50 },
      });

      const deal = result.deals.find((d) => d.id === 'deal-001')!;
      const entity = deal.entities.find((e) => e.entityId === 'spv-001')!;
      expect(entity.allocationPercentage).toBe(50);
      expect(entity.allocatedAmount).toBe(750_000_000);
    });

    it('is a no-op for crystallized deal', () => {
      let state = appReducer(initialState, {
        type: 'SUBMIT_DEAL',
        payload: { dealId: 'deal-001' },
      });
      state = appReducer(state, {
        type: 'APPROVE_DEAL',
        payload: { dealId: 'deal-001' },
      });

      const result = appReducer(state, {
        type: 'UPDATE_DEAL_ALLOCATION',
        payload: { dealId: 'deal-001', entityId: 'spv-001', percentage: 99 },
      });

      const deal = result.deals.find((d) => d.id === 'deal-001')!;
      expect(deal.entities.find((e) => e.entityId === 'spv-001')!.allocationPercentage).toBe(45);
    });
  });

  describe('APPROVE_DEAL', () => {
    it('sets allDealsCrystallized when all deals are crystallized', () => {
      let state = initialState;

      // Submit and approve all deals
      for (const deal of state.deals) {
        state = appReducer(state, { type: 'SUBMIT_DEAL', payload: { dealId: deal.id } });
        state = appReducer(state, { type: 'APPROVE_DEAL', payload: { dealId: deal.id } });
      }

      expect(state.allDealsCrystallized).toBe(true);
    });
  });

  describe('REOPEN_DEAL', () => {
    it('sets allDealsCrystallized to false', () => {
      let state = initialState;

      // Crystallize all
      for (const deal of state.deals) {
        state = appReducer(state, { type: 'SUBMIT_DEAL', payload: { dealId: deal.id } });
        state = appReducer(state, { type: 'APPROVE_DEAL', payload: { dealId: deal.id } });
      }

      expect(state.allDealsCrystallized).toBe(true);

      state = appReducer(state, { type: 'REOPEN_DEAL', payload: { dealId: 'deal-001' } });
      expect(state.allDealsCrystallized).toBe(false);
    });
  });

  // ─── Investor Actions ───────────────────────────────────────────────────

  describe('UPDATE_INVESTOR_ALLOCATION', () => {
    it('updates allocation percentage and recalculates amount', () => {
      const result = appReducer(initialState, {
        type: 'UPDATE_INVESTOR_ALLOCATION',
        payload: { investorId: 'inv-001', allocationIndex: 0, percentage: 25 },
      });

      const investor = result.investors.find((i) => i.id === 'inv-001')!;
      expect(investor.allocations[0].allocationPercentage).toBe(25);
      expect(investor.allocations[0].allocatedAmount).toBe(
        Math.round(investor.totalCommitment * 0.25 * 100) / 100
      );
    });

    it('is a no-op for crystallized investor', () => {
      let state = appReducer(initialState, {
        type: 'SUBMIT_INVESTOR',
        payload: { investorId: 'inv-001' },
      });
      state = appReducer(state, {
        type: 'APPROVE_INVESTOR',
        payload: { investorId: 'inv-001' },
      });

      const result = appReducer(state, {
        type: 'UPDATE_INVESTOR_ALLOCATION',
        payload: { investorId: 'inv-001', allocationIndex: 0, percentage: 99 },
      });

      const investor = result.investors.find((i) => i.id === 'inv-001')!;
      expect(investor.allocations[0].allocationPercentage).toBe(22);
    });
  });

  // ─── SPV Request Actions ────────────────────────────────────────────────

  describe('SUBMIT_SPV_REQUEST', () => {
    it('creates a new SPV request with Pending Approval status', () => {
      const result = appReducer(initialState, {
        type: 'SUBMIT_SPV_REQUEST',
        payload: {
          spvName: 'Test SPV LLC',
          spvType: 'Holding Company',
          jurisdiction: 'Delaware',
          formationDate: '2025-06-01',
          managingEntity: 'CITCO Fund Services',
          fundAssociation: 'Test Fund',
          purposeDescription: 'Test purpose',
          requestedBy: 'Test User',
        },
      });

      const newRequest = result.spvRequests[result.spvRequests.length - 1];
      expect(newRequest.spvName).toBe('Test SPV LLC');
      expect(newRequest.status).toBe('Pending Approval');
      expect(result.spvRequests.length).toBe(initialState.spvRequests.length + 1);
    });
  });

  describe('APPROVE_SPV_REQUEST', () => {
    it('changes Pending Approval to Approved', () => {
      const result = appReducer(initialState, {
        type: 'APPROVE_SPV_REQUEST',
        payload: { requestId: 'req-001' },
      });

      const request = result.spvRequests.find((r) => r.id === 'req-001')!;
      expect(request.status).toBe('Approved');
    });
  });

  describe('REJECT_SPV_REQUEST', () => {
    it('changes Pending Approval to Rejected with reason', () => {
      const result = appReducer(initialState, {
        type: 'REJECT_SPV_REQUEST',
        payload: { requestId: 'req-001', reason: 'Not needed' },
      });

      const request = result.spvRequests.find((r) => r.id === 'req-001')!;
      expect(request.status).toBe('Rejected');
      expect(request.rejectionReason).toBe('Not needed');
    });
  });
});
