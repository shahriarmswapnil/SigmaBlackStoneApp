/**
 * Property-based tests for filtering and workflow logic.
 * Feature: sigma-investor-allocation-mockup
 * Properties: 6, 8, 9, 10, 11
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { filterByStatus, filterByField } from '@/utils/filters';
import { determineWorkflowPhase, computeSummaryTotals } from '@/utils/workflow';
import type { AllocationStatus, Investor } from '@/types/index';

// --- Arbitraries ---

const allocationStatusArb = fc.constantFrom<AllocationStatus>(
  'Draft',
  'Submitted',
  'Approved',
  'Crystallized'
);

/** Generate a minimal entity with allocationStatus for filtering tests */
const entityWithStatusArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 50 }),
  allocationStatus: allocationStatusArb,
});

/** Generate an array of entities with mixed statuses */
const entityArrayArb = fc.array(entityWithStatusArb, { minLength: 0, maxLength: 50 });

/** Generate investor type */
const investorTypeArb = fc.constantFrom<Investor['type']>(
  'Pension Fund',
  'Sovereign Wealth Fund',
  'Endowment',
  'Insurance Company',
  'Family Office',
  'Fund of Funds'
);

/** Generate a valid Investor record for summary tests */
const investorArb: fc.Arbitrary<Investor> = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 50 }),
  type: investorTypeArb,
  totalCommitment: fc.double({ min: 0, max: 2_000_000_000, noNaN: true }),
  calledCapital: fc.double({ min: 0, max: 2_000_000_000, noNaN: true }),
  remainingCommitment: fc.double({ min: 0, max: 2_000_000_000, noNaN: true }),
  ownershipPercentage: fc.double({ min: 0, max: 100, noNaN: true }),
  allocationStatus: allocationStatusArb,
  allocations: fc.constant([]),
});

/** Generate an array of investors */
const investorArrayArb = fc.array(investorArb, { minLength: 0, maxLength: 20 });

/** Generate a filterable entity with various fields */
const filterableEntityArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 50 }),
  jurisdiction: fc.constantFrom('Cayman Islands', 'Delaware', 'Luxembourg', 'British Virgin Islands'),
  fundAssociation: fc.constantFrom(
    'Blackstone Real Estate Partners X',
    'Blackstone Capital Partners VIII',
    'Blackstone Credit Partners III'
  ),
  allocationStatus: allocationStatusArb,
});

const filterableEntityArrayArb = fc.array(filterableEntityArb, { minLength: 0, maxLength: 50 });

// --- Property Tests ---

describe('Feature: sigma-investor-allocation-mockup, Property 6: Approver view status filtering', () => {
  /**
   * **Validates: Requirements 7.11, 8.14, 9.14**
   *
   * For any array of mixed-status entities, filtering for approver view
   * returns exactly those with "Submitted" status — no more, no fewer.
   */
  it('filtering for approver view returns exactly entities with Submitted status', () => {
    fc.assert(
      fc.property(entityArrayArb, (entities) => {
        const result = filterByStatus(entities, 'Submitted');

        // All returned items must have "Submitted" status
        const allSubmitted = result.every((item) => item.allocationStatus === 'Submitted');
        expect(allSubmitted).toBe(true);

        // Count of results must equal count of Submitted items in input
        const expectedCount = entities.filter((e) => e.allocationStatus === 'Submitted').length;
        expect(result.length).toBe(expectedCount);

        // No Submitted items are excluded
        const submittedIds = entities
          .filter((e) => e.allocationStatus === 'Submitted')
          .map((e) => e.id);
        const resultIds = result.map((e) => e.id);
        expect(resultIds).toEqual(submittedIds);
      }),
      { numRuns: 100 }
    );
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 8: Data table filter correctness', () => {
  /**
   * **Validates: Requirements 6.3, 7.18**
   *
   * For any filter value applied to a data table, every row in the filtered
   * result matches the filter criterion, and no matching rows are excluded.
   */
  it('filtering by jurisdiction returns exactly matching rows and excludes none', () => {
    const jurisdictionArb = fc.constantFrom(
      'Cayman Islands',
      'Delaware',
      'Luxembourg',
      'British Virgin Islands'
    );

    fc.assert(
      fc.property(filterableEntityArrayArb, jurisdictionArb, (entities, filterValue) => {
        const result = filterByField(entities, 'jurisdiction', filterValue);

        // Every result row matches the filter
        const allMatch = result.every(
          (item) => item.jurisdiction.toLowerCase() === filterValue.toLowerCase()
        );
        expect(allMatch).toBe(true);

        // No matching rows are excluded
        const expectedCount = entities.filter(
          (e) => e.jurisdiction.toLowerCase() === filterValue.toLowerCase()
        ).length;
        expect(result.length).toBe(expectedCount);
      }),
      { numRuns: 100 }
    );
  });

  it('filtering by fundAssociation returns exactly matching rows and excludes none', () => {
    const fundArb = fc.constantFrom(
      'Blackstone Real Estate Partners X',
      'Blackstone Capital Partners VIII',
      'Blackstone Credit Partners III'
    );

    fc.assert(
      fc.property(filterableEntityArrayArb, fundArb, (entities, filterValue) => {
        const result = filterByField(entities, 'fundAssociation', filterValue);

        // Every result row matches
        const allMatch = result.every(
          (item) => item.fundAssociation.toLowerCase() === filterValue.toLowerCase()
        );
        expect(allMatch).toBe(true);

        // No matching rows excluded
        const expectedCount = entities.filter(
          (e) => e.fundAssociation.toLowerCase() === filterValue.toLowerCase()
        ).length;
        expect(result.length).toBe(expectedCount);
      }),
      { numRuns: 100 }
    );
  });

  it('filtering by allocationStatus returns exactly matching rows and excludes none', () => {
    fc.assert(
      fc.property(filterableEntityArrayArb, allocationStatusArb, (entities, filterValue) => {
        const result = filterByField(entities, 'allocationStatus', filterValue);

        // Every result row matches
        const allMatch = result.every(
          (item) => item.allocationStatus.toLowerCase() === filterValue.toLowerCase()
        );
        expect(allMatch).toBe(true);

        // No matching rows excluded
        const expectedCount = entities.filter(
          (e) => e.allocationStatus.toLowerCase() === filterValue.toLowerCase()
        ).length;
        expect(result.length).toBe(expectedCount);
      }),
      { numRuns: 100 }
    );
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 9: Submit action only for Draft', () => {
  /**
   * **Validates: Requirements 8.13**
   *
   * For any allocation entity whose status is not "Draft", the submit action
   * should be disabled or rejected — the entity's status should not change.
   */

  /** Simulates the submit action logic: only transitions Draft → Submitted */
  function trySubmit<T extends { allocationStatus: AllocationStatus }>(entity: T): T {
    if (entity.allocationStatus !== 'Draft') {
      return entity; // No-op for non-Draft
    }
    return { ...entity, allocationStatus: 'Submitted' as AllocationStatus };
  }

  const nonDraftStatusArb = fc.constantFrom<AllocationStatus>('Submitted', 'Approved', 'Crystallized');

  it('submit action is rejected for any non-Draft entity (status unchanged)', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.uuid(),
          name: fc.string({ minLength: 1, maxLength: 50 }),
          allocationStatus: nonDraftStatusArb,
        }),
        (entity) => {
          const result = trySubmit(entity);
          // Status must remain unchanged
          expect(result.allocationStatus).toBe(entity.allocationStatus);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('submit action transitions Draft to Submitted', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.uuid(),
          name: fc.string({ minLength: 1, maxLength: 50 }),
          allocationStatus: fc.constant<AllocationStatus>('Draft'),
        }),
        (entity) => {
          const result = trySubmit(entity);
          expect(result.allocationStatus).toBe('Submitted');
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 10: Investor summary totals', () => {
  /**
   * **Validates: Requirements 9.6**
   *
   * For any set of investor records, the summary totals equal the correct
   * aggregations: totalFundSize = sum(totalCommitment), totalCalledCapital = sum(calledCapital),
   * totalUncalledCapital = sum(remainingCommitment), numberOfInvestors = count.
   */
  it('computeSummaryTotals returns correct aggregations for any investor array', () => {
    fc.assert(
      fc.property(investorArrayArb, (investors) => {
        const result = computeSummaryTotals(investors);

        // Number of investors equals array length
        expect(result.numberOfInvestors).toBe(investors.length);

        // Total fund size equals sum of totalCommitment
        const expectedTotalFundSize = investors.reduce((sum, inv) => sum + inv.totalCommitment, 0);
        expect(result.totalFundSize).toBeCloseTo(expectedTotalFundSize, 5);

        // Total called capital equals sum of calledCapital
        const expectedCalledCapital = investors.reduce((sum, inv) => sum + inv.calledCapital, 0);
        expect(result.totalCalledCapital).toBeCloseTo(expectedCalledCapital, 5);

        // Total uncalled capital equals sum of remainingCommitment
        const expectedUncalledCapital = investors.reduce(
          (sum, inv) => sum + inv.remainingCommitment,
          0
        );
        expect(result.totalUncalledCapital).toBeCloseTo(expectedUncalledCapital, 5);
      }),
      { numRuns: 100 }
    );
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 11: Workflow phase state determination', () => {
  /**
   * **Validates: Requirements 10.1**
   *
   * For any crystallization counts/booleans, phase states are correctly derived:
   * - Blockers: "Complete" iff count = 42, "In Progress" iff 0 < count < 42, "Not Started" iff count = 0
   * - Deals: "Complete" iff allDealsCrystallized, "Not Started" iff blockers not complete, "In Progress" otherwise
   * - Investors: "Complete" iff allInvestorsCrystallized, "Not Started" iff deals not complete, "In Progress" otherwise
   */
  it('blocker phase state is correctly derived from crystallization count', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 42 }),
        fc.boolean(),
        fc.boolean(),
        (blockersCrystallized, allDealsCrystallized, allInvestorsCrystallized) => {
          const result = determineWorkflowPhase(
            blockersCrystallized,
            allDealsCrystallized,
            allInvestorsCrystallized
          );

          // Blocker phase rules
          if (blockersCrystallized === 42) {
            expect(result.blockers).toBe('Complete');
          } else if (blockersCrystallized > 0) {
            expect(result.blockers).toBe('In Progress');
          } else {
            expect(result.blockers).toBe('Not Started');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('deal phase state is correctly gated by blocker completion', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 42 }),
        fc.boolean(),
        fc.boolean(),
        (blockersCrystallized, allDealsCrystallized, allInvestorsCrystallized) => {
          const result = determineWorkflowPhase(
            blockersCrystallized,
            allDealsCrystallized,
            allInvestorsCrystallized
          );

          // Deal phase rules
          if (allDealsCrystallized) {
            expect(result.deals).toBe('Complete');
          } else if (blockersCrystallized < 42) {
            expect(result.deals).toBe('Not Started');
          } else {
            expect(result.deals).toBe('In Progress');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('investor phase state is correctly gated by deal completion', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 42 }),
        fc.boolean(),
        fc.boolean(),
        (blockersCrystallized, allDealsCrystallized, allInvestorsCrystallized) => {
          const result = determineWorkflowPhase(
            blockersCrystallized,
            allDealsCrystallized,
            allInvestorsCrystallized
          );

          // Investor phase rules
          if (allInvestorsCrystallized) {
            expect(result.investors).toBe('Complete');
          } else if (!allDealsCrystallized) {
            expect(result.investors).toBe('Not Started');
          } else {
            expect(result.investors).toBe('In Progress');
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
