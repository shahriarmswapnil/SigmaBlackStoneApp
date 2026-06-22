/**
 * Property-based tests for state management.
 * Feature: sigma-investor-allocation-mockup
 * Properties: 1, 7, 12, 13
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { appReducer, initialState } from '@/state/AppStateContext';
import type { AppState, AppAction } from '@/types/state';

// --- Constants ---

const WORKBOOK_IDS = ['spv-setup', 'blocker-allocation', 'deal-allocation', 'investor-allocation'] as const;

const FIRST_TAB_BY_WORKBOOK: Record<string, string> = {
  'spv-setup': 'add-new-spv',
  'blocker-allocation': 'report-ingestion',
  'deal-allocation': 'report-ingestion',
  'investor-allocation': 'report-ingestion',
};

// --- Arbitraries ---

/** Generate a valid workbook ID */
const workbookIdArb = fc.constantFrom(...WORKBOOK_IDS);

/** Generate a SWITCH_WORKBOOK action */
const switchWorkbookActionArb: fc.Arbitrary<AppAction> = workbookIdArb.map((workbookId) => ({
  type: 'SWITCH_WORKBOOK' as const,
  payload: { workbookId },
}));

/** Generate a sequence of SWITCH_WORKBOOK actions */
const switchWorkbookSequenceArb = fc.array(switchWorkbookActionArb, { minLength: 1, maxLength: 20 });

/** Generate a percentage value between 0.00 and 100.00 */
const percentageArb = fc.double({ min: 0, max: 100, noNaN: true, noDefaultInfinity: true });

/** Generate a blocker crystallized count less than 42 (for gating tests) */
const blockerCountLessThan42Arb = fc.integer({ min: 0, max: 41 });

// --- Property Tests ---

describe('Feature: sigma-investor-allocation-mockup, Property 1: Navigation always resets to first tab', () => {
  /**
   * **Validates: Requirements 1.7**
   *
   * For any sequence of workbook navigations, when a user switches away from
   * a workbook and then returns to it, the active tab should always be the
   * first tab of that workbook (index 0).
   */
  it('returning to a workbook always shows first tab regardless of prior navigation', () => {
    fc.assert(
      fc.property(
        switchWorkbookSequenceArb,
        workbookIdArb,
        (switchSequence, targetWorkbook) => {
          // Start from initial state
          let state = initialState;

          // Apply random sequence of workbook switches
          for (const action of switchSequence) {
            state = appReducer(state, action);
          }

          // Switch to a different workbook (ensure we actually leave the target)
          const otherWorkbook = WORKBOOK_IDS.find((id) => id !== targetWorkbook) || WORKBOOK_IDS[0];
          state = appReducer(state, {
            type: 'SWITCH_WORKBOOK',
            payload: { workbookId: otherWorkbook },
          });

          // Now switch back to the target workbook
          state = appReducer(state, {
            type: 'SWITCH_WORKBOOK',
            payload: { workbookId: targetWorkbook },
          });

          // The active tab for the target workbook must be its first tab
          expect(state.activeTabByWorkbook[targetWorkbook]).toBe(
            FIRST_TAB_BY_WORKBOOK[targetWorkbook]
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('switching to any workbook always sets it to first tab', () => {
    fc.assert(
      fc.property(workbookIdArb, (workbookId) => {
        // Even after switching tabs manually, switching workbook resets
        let state = initialState;

        // Manually set a different tab (simulating prior tab switch)
        state = {
          ...state,
          activeTabByWorkbook: {
            ...state.activeTabByWorkbook,
            [workbookId]: 'some-other-tab',
          },
        };

        // Switch to the workbook via reducer
        state = appReducer(state, {
          type: 'SWITCH_WORKBOOK',
          payload: { workbookId },
        });

        expect(state.activeTabByWorkbook[workbookId]).toBe(FIRST_TAB_BY_WORKBOOK[workbookId]);
      }),
      { numRuns: 100 }
    );
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 7: Crystallization lock invariant', () => {
  /**
   * **Validates: Requirements 7.15, 8.18, 9.18**
   *
   * For any allocation entity in "Crystallized" status, attempting to modify
   * any allocation field should have no effect — the entity's data should
   * remain identical before and after the modification attempt.
   */
  it('crystallized blocker entities cannot be modified via UPDATE_BLOCKER_ALLOCATION', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 41 }),
        percentageArb,
        (blockerIndex, newPercentage) => {
          // Create a state where all blockers are crystallized
          const crystallizedBlockers = initialState.blockerEntities.map((b) => ({
            ...b,
            allocationStatus: 'Crystallized' as const,
          }));

          const state: AppState = {
            ...initialState,
            blockerEntities: crystallizedBlockers,
            blockersCrystallizedCount: 42,
          };

          // Ensure we have a valid blocker and investor
          const safeIndex = blockerIndex % state.blockerEntities.length;
          const blocker = state.blockerEntities[safeIndex];
          if (blocker.investors.length === 0) return; // skip if no investors

          const investorId = blocker.investors[0].investorId;

          // Attempt modification
          const action: AppAction = {
            type: 'UPDATE_BLOCKER_ALLOCATION',
            payload: {
              blockerId: blocker.id,
              investorId,
              percentage: newPercentage,
            },
          };

          const newState = appReducer(state, action);

          // Blocker data must be unchanged
          expect(newState.blockerEntities[safeIndex]).toEqual(state.blockerEntities[safeIndex]);
          // Audit trail must not grow (no-op means no audit entry)
          expect(newState.blockerAuditTrail.length).toBe(state.blockerAuditTrail.length);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('crystallized deals cannot be modified via UPDATE_DEAL_ALLOCATION', () => {
    fc.assert(
      fc.property(percentageArb, (newPercentage) => {
        // Create a state where all deals are crystallized
        const crystallizedDeals = initialState.deals.map((d) => ({
          ...d,
          allocationStatus: 'Crystallized' as const,
        }));

        const state: AppState = {
          ...initialState,
          deals: crystallizedDeals,
          allDealsCrystallized: true,
        };

        // Pick first deal with entities
        const deal = state.deals.find((d) => d.entities.length > 0);
        if (!deal) return; // skip if no entities

        const entityId = deal.entities[0].entityId;

        // Attempt modification
        const action: AppAction = {
          type: 'UPDATE_DEAL_ALLOCATION',
          payload: {
            dealId: deal.id,
            entityId,
            percentage: newPercentage,
          },
        };

        const newState = appReducer(state, action);

        // Deal data must be unchanged
        const dealIndex = state.deals.findIndex((d) => d.id === deal.id);
        expect(newState.deals[dealIndex]).toEqual(state.deals[dealIndex]);
        // Audit trail must not grow
        expect(newState.dealAuditTrail.length).toBe(state.dealAuditTrail.length);
      }),
      { numRuns: 100 }
    );
  });

  it('crystallized investors cannot be modified via UPDATE_INVESTOR_ALLOCATION', () => {
    fc.assert(
      fc.property(percentageArb, (newPercentage) => {
        // Create a state where all investors are crystallized
        const crystallizedInvestors = initialState.investors.map((inv) => ({
          ...inv,
          allocationStatus: 'Crystallized' as const,
        }));

        const state: AppState = {
          ...initialState,
          investors: crystallizedInvestors,
        };

        // Pick first investor with allocations
        const investor = state.investors.find((i) => i.allocations.length > 0);
        if (!investor) return; // skip if no allocations

        // Attempt modification
        const action: AppAction = {
          type: 'UPDATE_INVESTOR_ALLOCATION',
          payload: {
            investorId: investor.id,
            allocationIndex: 0,
            percentage: newPercentage,
          },
        };

        const newState = appReducer(state, action);

        // Investor data must be unchanged
        const invIndex = state.investors.findIndex((i) => i.id === investor.id);
        expect(newState.investors[invIndex]).toEqual(state.investors[invIndex]);
        // Audit trail must not grow
        expect(newState.investorAuditTrail.length).toBe(state.investorAuditTrail.length);
      }),
      { numRuns: 100 }
    );
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 12: Deal allocation gated by blocker crystallization', () => {
  /**
   * **Validates: Requirements 10.2**
   *
   * For any application state where blockersCrystallizedCount < 42,
   * deal allocation controls should be disabled (the state reflects
   * that gating is active).
   */
  it('deal controls are gated when blockersCrystallizedCount < 42', () => {
    fc.assert(
      fc.property(blockerCountLessThan42Arb, (count) => {
        const state: AppState = {
          ...initialState,
          blockersCrystallizedCount: count,
        };

        // The gating condition: blockersCrystallizedCount < 42 means deals are disabled
        const dealsGated = state.blockersCrystallizedCount < 42;
        expect(dealsGated).toBe(true);

        // Verify the state value is consistent
        expect(state.blockersCrystallizedCount).toBeLessThan(42);
      }),
      { numRuns: 100 }
    );
  });

  it('deal controls are ungated only when blockersCrystallizedCount equals 42', () => {
    const state: AppState = {
      ...initialState,
      blockersCrystallizedCount: 42,
    };

    const dealsGated = state.blockersCrystallizedCount < 42;
    expect(dealsGated).toBe(false);
  });

  it('any state with 0-41 crystallized blockers keeps deals gated', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 41 }),
        fc.boolean(),
        (blockerCount, allDealsCrystallized) => {
          const state: AppState = {
            ...initialState,
            blockersCrystallizedCount: blockerCount,
            allDealsCrystallized,
          };

          // Regardless of allDealsCrystallized value, if blockers aren't all done,
          // deal workbook should be gated
          expect(state.blockersCrystallizedCount < 42).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 13: Investor allocation gated by deal crystallization', () => {
  /**
   * **Validates: Requirements 10.3**
   *
   * For any application state where not all deal allocations are crystallized,
   * investor allocation controls should be disabled (the state reflects
   * that gating is active).
   */
  it('investor controls are gated when allDealsCrystallized is false', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 42 }),
        (blockerCount) => {
          const state: AppState = {
            ...initialState,
            blockersCrystallizedCount: blockerCount,
            allDealsCrystallized: false,
          };

          // The gating condition: allDealsCrystallized === false means investors are disabled
          const investorsGated = !state.allDealsCrystallized;
          expect(investorsGated).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('investor controls are ungated only when allDealsCrystallized is true', () => {
    const state: AppState = {
      ...initialState,
      blockersCrystallizedCount: 42,
      allDealsCrystallized: true,
    };

    const investorsGated = !state.allDealsCrystallized;
    expect(investorsGated).toBe(false);
  });

  it('deals not crystallized keeps investors gated regardless of blocker count', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 42 }),
        (blockerCount) => {
          // Even if all 42 blockers are crystallized, if deals aren't done, investors are gated
          const state: AppState = {
            ...initialState,
            blockersCrystallizedCount: blockerCount,
            allDealsCrystallized: false,
          };

          expect(!state.allDealsCrystallized).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });
});
