/**
 * Data Validation Tests — Task 12.1
 *
 * Validates sample data realism and referential integrity:
 * - All 42 blocker entities have future SLA deadlines
 * - Fund names are consistent across workbooks
 * - Investor, SPV, and deal names are consistent across all references
 * - Financial amounts are within specified ranges
 * - Jurisdictions are limited to allowed values
 *
 * Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.7
 */

import { describe, it, expect } from 'vitest';
import { funds } from '@/data/funds';
import { spvs } from '@/data/spvs';
import { blockerEntities } from '@/data/blockers';
import { deals } from '@/data/deals';
import { investors } from '@/data/investors';
import { spvRequests } from '@/data/spvRequests';

// --- Constants ---

const VALID_JURISDICTIONS = [
  'Cayman Islands',
  'Delaware',
  'Luxembourg',
  'British Virgin Islands',
] as const;

const EXPECTED_FUND_NAMES = [
  'Blackstone Real Estate Partners X',
  'Blackstone Capital Partners VIII',
  'Blackstone Credit Partners III',
];

const VALID_INVESTOR_TYPES = [
  'Pension Fund',
  'Sovereign Wealth Fund',
  'Endowment',
  'Insurance Company',
  'Family Office',
  'Fund of Funds',
];

// Financial amount ranges (USD)
const FUND_SIZE_MIN = 500_000_000; // $500M
const FUND_SIZE_MAX = 30_000_000_000; // $30B
const COMMITMENT_MIN = 10_000_000; // $10M
const COMMITMENT_MAX = 2_000_000_000; // $2B
const DEAL_SIZE_MIN = 50_000_000; // $50M
const DEAL_SIZE_MAX = 5_000_000_000; // $5B

describe('Sample Data Validation (Task 12.1)', () => {
  describe('Blocker Entities — Count and SLA Deadlines', () => {
    it('should have exactly 42 blocker entities', () => {
      expect(blockerEntities).toHaveLength(42);
    });

    it('all 42 blocker entities should have SLA deadlines set to future dates', () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      blockerEntities.forEach((blocker) => {
        const deadline = new Date(blocker.slaDeadline);
        expect(
          deadline.getTime(),
          `Blocker "${blocker.name}" SLA deadline ${blocker.slaDeadline} should be in the future (today: ${today.toISOString().split('T')[0]})`
        ).toBeGreaterThan(today.getTime());
      });
    });
  });

  describe('Fund Names Consistency (Req 11.1)', () => {
    it('should include all three expected Blackstone fund names', () => {
      const fundNames = funds.map((f) => f.name);
      EXPECTED_FUND_NAMES.forEach((expected) => {
        expect(fundNames).toContain(expected);
      });
    });

    it('fund names used in SPVs should reference valid fund names', () => {
      const fundNames = funds.map((f) => f.name);
      spvs.forEach((spv) => {
        expect(
          fundNames,
          `SPV "${spv.name}" references unknown fund "${spv.fundAssociation}"`
        ).toContain(spv.fundAssociation);
      });
    });

    it('fund names used in SPV requests should reference valid fund names', () => {
      const fundNames = funds.map((f) => f.name);
      spvRequests.forEach((req) => {
        expect(
          fundNames,
          `SPV Request "${req.spvName}" references unknown fund "${req.fundAssociation}"`
        ).toContain(req.fundAssociation);
      });
    });
  });

  describe('Investor Names Consistency (Req 11.3)', () => {
    it('should have at least 6 distinct investor names', () => {
      expect(investors.length).toBeGreaterThanOrEqual(6);
    });

    it('should cover at least 4 institutional investor types', () => {
      const types = new Set(investors.map((inv) => inv.type));
      expect(types.size).toBeGreaterThanOrEqual(4);
    });

    it('investor names in blockers should reference valid investors', () => {
      const investorNames = investors.map((inv) => inv.name);
      blockerEntities.forEach((blocker) => {
        blocker.investors.forEach((alloc) => {
          expect(
            investorNames,
            `Blocker "${blocker.name}" references unknown investor "${alloc.investorName}"`
          ).toContain(alloc.investorName);
        });
      });
    });

    it('investor IDs in blockers should reference valid investor IDs', () => {
      const investorIds = investors.map((inv) => inv.id);
      blockerEntities.forEach((blocker) => {
        blocker.investors.forEach((alloc) => {
          expect(
            investorIds,
            `Blocker "${blocker.name}" references unknown investor ID "${alloc.investorId}"`
          ).toContain(alloc.investorId);
        });
      });
    });
  });

  describe('SPV Names Consistency (Req 11.2)', () => {
    it('SPV names should follow naming convention patterns', () => {
      // Patterns: "[Fund Abbreviation] SPV [N] LLC", "[Fund] Holdings [N] Ltd", or "[Fund Abbreviation] Blocker [N] LLC"
      const spvNamePattern = /^.+ (SPV|Holdings|Blocker) \d+ (LLC|Ltd)$/;
      spvs.forEach((spv) => {
        expect(
          spv.name,
          `SPV "${spv.name}" does not match naming convention`
        ).toMatch(spvNamePattern);
      });
    });

    it('underlying SPV names in blockers should reference valid SPVs', () => {
      const spvNames = spvs.map((s) => s.name);
      blockerEntities.forEach((blocker) => {
        expect(
          spvNames,
          `Blocker "${blocker.name}" references unknown SPV "${blocker.underlyingSPV}"`
        ).toContain(blocker.underlyingSPV);
      });
    });

    it('entity names in deals should reference valid SPVs or blockers', () => {
      const validEntityNames = [
        ...spvs.map((s) => s.name),
        ...blockerEntities.map((b) => b.name),
      ];
      deals.forEach((deal) => {
        deal.entities.forEach((entity) => {
          expect(
            validEntityNames,
            `Deal "${deal.name}" references unknown entity "${entity.entityName}"`
          ).toContain(entity.entityName);
        });
      });
    });

    it('SPV names in investor allocations should reference valid SPVs', () => {
      const spvNames = spvs.map((s) => s.name);
      investors.forEach((investor) => {
        investor.allocations.forEach((alloc) => {
          expect(
            spvNames,
            `Investor "${investor.name}" references unknown SPV "${alloc.spvName}"`
          ).toContain(alloc.spvName);
        });
      });
    });
  });

  describe('Deal Names Consistency (Req 11.7)', () => {
    it('deal names in investor allocations should reference valid deals', () => {
      const dealNames = deals.map((d) => d.name);
      investors.forEach((investor) => {
        investor.allocations.forEach((alloc) => {
          expect(
            dealNames,
            `Investor "${investor.name}" references unknown deal "${alloc.dealName}"`
          ).toContain(alloc.dealName);
        });
      });
    });
  });

  describe('Financial Amounts Within Ranges (Req 11.4)', () => {
    it('fund total sizes should be between $500M and $30B', () => {
      funds.forEach((fund) => {
        expect(
          fund.totalSize,
          `Fund "${fund.name}" size $${fund.totalSize} is out of range`
        ).toBeGreaterThanOrEqual(FUND_SIZE_MIN);
        expect(
          fund.totalSize,
          `Fund "${fund.name}" size $${fund.totalSize} is out of range`
        ).toBeLessThanOrEqual(FUND_SIZE_MAX);
      });
    });

    it('investor commitments should be between $10M and $2B', () => {
      investors.forEach((investor) => {
        expect(
          investor.totalCommitment,
          `Investor "${investor.name}" commitment $${investor.totalCommitment} is out of range`
        ).toBeGreaterThanOrEqual(COMMITMENT_MIN);
        expect(
          investor.totalCommitment,
          `Investor "${investor.name}" commitment $${investor.totalCommitment} is out of range`
        ).toBeLessThanOrEqual(COMMITMENT_MAX);
      });
    });

    it('deal sizes should be between $50M and $5B', () => {
      deals.forEach((deal) => {
        expect(
          deal.totalDealSize,
          `Deal "${deal.name}" size $${deal.totalDealSize} is out of range`
        ).toBeGreaterThanOrEqual(DEAL_SIZE_MIN);
        expect(
          deal.totalDealSize,
          `Deal "${deal.name}" size $${deal.totalDealSize} is out of range`
        ).toBeLessThanOrEqual(DEAL_SIZE_MAX);
      });
    });
  });

  describe('Jurisdictions Limited to Allowed Values (Req 11.5)', () => {
    it('all SPV jurisdictions should be in the allowed set', () => {
      spvs.forEach((spv) => {
        expect(
          VALID_JURISDICTIONS as readonly string[],
          `SPV "${spv.name}" has invalid jurisdiction "${spv.jurisdiction}"`
        ).toContain(spv.jurisdiction);
      });
    });

    it('all SPV request jurisdictions should be in the allowed set', () => {
      spvRequests.forEach((req) => {
        expect(
          VALID_JURISDICTIONS as readonly string[],
          `SPV Request "${req.spvName}" has invalid jurisdiction "${req.jurisdiction}"`
        ).toContain(req.jurisdiction);
      });
    });
  });

  describe('Cross-Workbook Referential Integrity (Req 11.7)', () => {
    it('all fund abbreviations used in blocker names should match fund data', () => {
      const fundAbbreviations = funds.map((f) => f.abbreviation);
      // Blocker names follow pattern: "[Abbreviation] Blocker [N] LLC"
      blockerEntities.forEach((blocker) => {
        const prefix = blocker.name.replace(/ Blocker \d+ LLC$/, '');
        expect(
          fundAbbreviations,
          `Blocker "${blocker.name}" prefix "${prefix}" does not match any fund abbreviation`
        ).toContain(prefix);
      });
    });

    it('investor types should all be valid types', () => {
      investors.forEach((investor) => {
        expect(
          VALID_INVESTOR_TYPES,
          `Investor "${investor.name}" has invalid type "${investor.type}"`
        ).toContain(investor.type);
      });
    });

    it('calledCapital + remainingCommitment should equal totalCommitment for each investor', () => {
      investors.forEach((investor) => {
        const sum = investor.calledCapital + investor.remainingCommitment;
        expect(
          sum,
          `Investor "${investor.name}" calledCapital ($${investor.calledCapital}) + remainingCommitment ($${investor.remainingCommitment}) != totalCommitment ($${investor.totalCommitment})`
        ).toBe(investor.totalCommitment);
      });
    });

    it('all blocker entities should have non-empty investors array', () => {
      blockerEntities.forEach((blocker) => {
        expect(
          blocker.investors.length,
          `Blocker "${blocker.name}" has no investors`
        ).toBeGreaterThan(0);
      });
    });

    it('all deals should have non-empty entities array', () => {
      deals.forEach((deal) => {
        expect(
          deal.entities.length,
          `Deal "${deal.name}" has no entities`
        ).toBeGreaterThan(0);
      });
    });
  });
});
