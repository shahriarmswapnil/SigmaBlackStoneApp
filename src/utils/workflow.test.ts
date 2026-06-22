import { describe, it, expect } from 'vitest';
import { determineWorkflowPhase, computeSummaryTotals } from './workflow';
import type { Investor } from '@/types/index';

describe('determineWorkflowPhase', () => {
  it('all Not Started when nothing is crystallized', () => {
    const result = determineWorkflowPhase(0, false, false);
    expect(result).toEqual({
      blockers: 'Not Started',
      deals: 'Not Started',
      investors: 'Not Started',
    });
  });

  it('Blockers In Progress when some crystallized', () => {
    const result = determineWorkflowPhase(20, false, false);
    expect(result).toEqual({
      blockers: 'In Progress',
      deals: 'Not Started',
      investors: 'Not Started',
    });
  });

  it('Blockers Complete, Deals In Progress when all 42 blockers crystallized', () => {
    const result = determineWorkflowPhase(42, false, false);
    expect(result).toEqual({
      blockers: 'Complete',
      deals: 'In Progress',
      investors: 'Not Started',
    });
  });

  it('Deals Complete, Investors In Progress when all deals crystallized', () => {
    const result = determineWorkflowPhase(42, true, false);
    expect(result).toEqual({
      blockers: 'Complete',
      deals: 'Complete',
      investors: 'In Progress',
    });
  });

  it('All Complete when everything is crystallized', () => {
    const result = determineWorkflowPhase(42, true, true);
    expect(result).toEqual({
      blockers: 'Complete',
      deals: 'Complete',
      investors: 'Complete',
    });
  });

  it('Investors Complete even if blockers in progress (idempotent check)', () => {
    // Edge case: allInvestorsCrystallized is true regardless of other states
    const result = determineWorkflowPhase(10, true, true);
    expect(result.investors).toBe('Complete');
  });
});

describe('computeSummaryTotals', () => {
  const investors: Investor[] = [
    {
      id: '1',
      name: 'CalPERS',
      type: 'Pension Fund',
      totalCommitment: 500000000,
      calledCapital: 300000000,
      remainingCommitment: 200000000,
      ownershipPercentage: 25,
      allocationStatus: 'Draft',
      allocations: [],
    },
    {
      id: '2',
      name: 'GIC Singapore',
      type: 'Sovereign Wealth Fund',
      totalCommitment: 750000000,
      calledCapital: 400000000,
      remainingCommitment: 350000000,
      ownershipPercentage: 37.5,
      allocationStatus: 'Submitted',
      allocations: [],
    },
  ];

  it('computes correct totals for investor array', () => {
    const result = computeSummaryTotals(investors);
    expect(result).toEqual({
      totalFundSize: 1250000000,
      totalCalledCapital: 700000000,
      totalUncalledCapital: 550000000,
      numberOfInvestors: 2,
    });
  });

  it('returns zeros for empty investor array', () => {
    const result = computeSummaryTotals([]);
    expect(result).toEqual({
      totalFundSize: 0,
      totalCalledCapital: 0,
      totalUncalledCapital: 0,
      numberOfInvestors: 0,
    });
  });
});
