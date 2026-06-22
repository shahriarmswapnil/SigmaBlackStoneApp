/**
 * Property-based tests for sample data validation.
 * Feature: sigma-investor-allocation-mockup
 *
 * Tests Properties 17, 18, 19, and 20 from the design document.
 * These tests validate that sample data adheres to realism and consistency constraints.
 */
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { funds, spvs, blockerEntities, deals, investors, spvRequests } from '@/data';

describe('Feature: sigma-investor-allocation-mockup, Property 17: SPV naming convention compliance', () => {
  /**
   * Validates: Requirements 11.2
   *
   * For any SPV in sample data, name matches one of the patterns:
   * - [Abbreviation] SPV [N] LLC
   * - [Fund] Holdings [N] Ltd
   * - [Abbreviation] Blocker [N] LLC
   */
  it('every SPV name should match an allowed naming pattern', () => {
    const fundAbbreviations = funds.map((f) => f.abbreviation);

    // Patterns: "[Abbreviation] SPV [N] LLC", "[Abbreviation] Holdings [N] Ltd", "[Abbreviation] Blocker [N] LLC"
    const spvPattern = /^.+ SPV \d+ LLC$/;
    const holdingsPattern = /^.+ Holdings \d+ Ltd$/;
    const blockerPattern = /^.+ Blocker \d+ LLC$/;

    fc.assert(
      fc.property(
        fc.constantFrom(...spvs),
        (spv) => {
          const matchesSPV = spvPattern.test(spv.name);
          const matchesHoldings = holdingsPattern.test(spv.name);
          const matchesBlocker = blockerPattern.test(spv.name);

          expect(
            matchesSPV || matchesHoldings || matchesBlocker,
            `SPV name "${spv.name}" does not match any allowed pattern`
          ).toBe(true);

          // Additionally, verify the prefix is a known fund abbreviation
          const prefix = spv.name.split(/ (SPV|Holdings|Blocker) /)[0];
          expect(
            fundAbbreviations.includes(prefix),
            `SPV name prefix "${prefix}" is not a known fund abbreviation`
          ).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('every blocker entity name should match the blocker naming pattern', () => {
    const fundAbbreviations = funds.map((f) => f.abbreviation);
    const blockerPattern = /^.+ Blocker \d+ LLC$/;

    fc.assert(
      fc.property(
        fc.constantFrom(...blockerEntities),
        (blocker) => {
          expect(
            blockerPattern.test(blocker.name),
            `Blocker name "${blocker.name}" does not match pattern "[Abbreviation] Blocker [N] LLC"`
          ).toBe(true);

          // Verify prefix is a known fund abbreviation
          const prefix = blocker.name.split(/ Blocker /)[0];
          expect(
            fundAbbreviations.includes(prefix),
            `Blocker name prefix "${prefix}" is not a known fund abbreviation`
          ).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('every SPV request name should match an allowed naming pattern', () => {
    const fundAbbreviations = funds.map((f) => f.abbreviation);

    const spvPattern = /^.+ SPV \d+ LLC$/;
    const holdingsPattern = /^.+ Holdings \d+ Ltd$/;
    const blockerPattern = /^.+ Blocker \d+ LLC$/;

    fc.assert(
      fc.property(
        fc.constantFrom(...spvRequests),
        (request) => {
          const matchesSPV = spvPattern.test(request.spvName);
          const matchesHoldings = holdingsPattern.test(request.spvName);
          const matchesBlocker = blockerPattern.test(request.spvName);

          expect(
            matchesSPV || matchesHoldings || matchesBlocker,
            `SPV request name "${request.spvName}" does not match any allowed pattern`
          ).toBe(true);

          // Verify prefix is a known fund abbreviation
          const prefix = request.spvName.split(/ (SPV|Holdings|Blocker) /)[0];
          expect(
            fundAbbreviations.includes(prefix),
            `SPV request name prefix "${prefix}" is not a known fund abbreviation`
          ).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 18: Financial amounts within valid ranges', () => {
  /**
   * Validates: Requirements 11.4
   *
   * For any financial amount in sample data:
   * - Fund sizes: $500,000,000 to $30,000,000,000
   * - Investor commitments: $10,000,000 to $2,000,000,000
   * - Deal sizes: $50,000,000 to $5,000,000,000
   */
  it('all fund totalSize values should be between $500M and $30B', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...funds),
        (fund) => {
          expect(fund.totalSize).toBeGreaterThanOrEqual(500_000_000);
          expect(fund.totalSize).toBeLessThanOrEqual(30_000_000_000);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('all investor totalCommitment values should be between $10M and $2B', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...investors),
        (investor) => {
          expect(investor.totalCommitment).toBeGreaterThanOrEqual(10_000_000);
          expect(investor.totalCommitment).toBeLessThanOrEqual(2_000_000_000);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('all deal totalDealSize values should be between $50M and $5B', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...deals),
        (deal) => {
          expect(deal.totalDealSize).toBeGreaterThanOrEqual(50_000_000);
          expect(deal.totalDealSize).toBeLessThanOrEqual(5_000_000_000);
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 19: Jurisdictions limited to allowed set', () => {
  /**
   * Validates: Requirements 11.5
   *
   * For any SPV or entity, jurisdiction must be one of:
   * "Cayman Islands", "Delaware", "Luxembourg", "British Virgin Islands"
   */
  const ALLOWED_JURISDICTIONS = [
    'Cayman Islands',
    'Delaware',
    'Luxembourg',
    'British Virgin Islands',
  ] as const;

  it('all SPV jurisdictions should be in the allowed set', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...spvs),
        (spv) => {
          expect(
            ALLOWED_JURISDICTIONS.includes(spv.jurisdiction as typeof ALLOWED_JURISDICTIONS[number]),
            `SPV "${spv.name}" has invalid jurisdiction "${spv.jurisdiction}"`
          ).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('all SPV request jurisdictions should be in the allowed set', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...spvRequests),
        (request) => {
          expect(
            ALLOWED_JURISDICTIONS.includes(request.jurisdiction as typeof ALLOWED_JURISDICTIONS[number]),
            `SPV request "${request.spvName}" has invalid jurisdiction "${request.jurisdiction}"`
          ).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Feature: sigma-investor-allocation-mockup, Property 20: Referential consistency across workbooks', () => {
  /**
   * Validates: Requirements 11.7
   *
   * For any entity name referenced in any workbook view,
   * that entity must exist in the shared sample data source — no orphan references.
   */
  const allFundNames = funds.map((f) => f.name);
  const allSPVNames = spvs.map((s) => s.name);
  const allBlockerNames = blockerEntities.map((b) => b.name);
  const allDealNames = deals.map((d) => d.name);
  const allInvestorNames = investors.map((i) => i.name);
  // Combined entity name set for cross-references
  const allEntityNames = new Set([...allSPVNames, ...allBlockerNames]);

  it('all SPV fundAssociation references should exist in funds data', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...spvs),
        (spv) => {
          expect(
            allFundNames.includes(spv.fundAssociation),
            `SPV "${spv.name}" references unknown fund "${spv.fundAssociation}"`
          ).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('all SPV request fundAssociation references should exist in funds data', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...spvRequests),
        (request) => {
          expect(
            allFundNames.includes(request.fundAssociation),
            `SPV request "${request.spvName}" references unknown fund "${request.fundAssociation}"`
          ).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('all blocker underlyingSPV references should exist in SPVs data', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...blockerEntities),
        (blocker) => {
          expect(
            allSPVNames.includes(blocker.underlyingSPV),
            `Blocker "${blocker.name}" references unknown SPV "${blocker.underlyingSPV}"`
          ).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('all blocker investor references should exist in investors data', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...blockerEntities),
        (blocker) => {
          for (const inv of blocker.investors) {
            expect(
              allInvestorNames.includes(inv.investorName),
              `Blocker "${blocker.name}" references unknown investor "${inv.investorName}"`
            ).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('all deal entity references should exist in SPVs or blockers data', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...deals),
        (deal) => {
          for (const entity of deal.entities) {
            expect(
              allEntityNames.has(entity.entityName),
              `Deal "${deal.name}" references unknown entity "${entity.entityName}"`
            ).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('all investor allocation SPV references should exist in SPVs data', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...investors),
        (investor) => {
          for (const alloc of investor.allocations) {
            expect(
              allSPVNames.includes(alloc.spvName),
              `Investor "${investor.name}" references unknown SPV "${alloc.spvName}"`
            ).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('all investor allocation deal references should exist in deals data', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...investors),
        (investor) => {
          for (const alloc of investor.allocations) {
            expect(
              allDealNames.includes(alloc.dealName),
              `Investor "${investor.name}" references unknown deal "${alloc.dealName}"`
            ).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
