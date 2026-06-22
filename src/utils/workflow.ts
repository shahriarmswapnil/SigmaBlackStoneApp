/**
 * Workflow phase determination and summary computation utilities.
 * Implements the sequential workflow logic: Blockers → Deals → Investors.
 */

import type { Investor } from '@/types/index';

/** Possible states for each workflow phase */
export type PhaseState = 'Not Started' | 'In Progress' | 'Complete';

/** Workflow phase status for all three allocation phases */
export interface WorkflowPhases {
  blockers: PhaseState;
  deals: PhaseState;
  investors: PhaseState;
}

/**
 * Determines the workflow phase state for each allocation phase based on
 * crystallization progress.
 *
 * Rules:
 * - Blockers: Complete if 42, In Progress if 0 < n < 42, Not Started if 0
 * - Deals: Complete if allDealsCrystallized, Not Started if blockers not complete, In Progress otherwise
 * - Investors: Complete if allInvestorsCrystallized, Not Started if deals not complete, In Progress otherwise
 */
export function determineWorkflowPhase(
  blockersCrystallized: number,
  allDealsCrystallized: boolean,
  allInvestorsCrystallized: boolean
): WorkflowPhases {
  // Determine blocker phase
  let blockers: PhaseState;
  if (blockersCrystallized === 42) {
    blockers = 'Complete';
  } else if (blockersCrystallized > 0) {
    blockers = 'In Progress';
  } else {
    blockers = 'Not Started';
  }

  // Determine deal phase (gated by blockers)
  let deals: PhaseState;
  if (allDealsCrystallized) {
    deals = 'Complete';
  } else if (blockers !== 'Complete') {
    deals = 'Not Started';
  } else {
    deals = 'In Progress';
  }

  // Determine investor phase (gated by deals)
  let investors: PhaseState;
  if (allInvestorsCrystallized) {
    investors = 'Complete';
  } else if (deals !== 'Complete') {
    investors = 'Not Started';
  } else {
    investors = 'In Progress';
  }

  return { blockers, deals, investors };
}

/** Summary totals computed from investor records */
export interface SummaryTotals {
  totalFundSize: number;
  totalCalledCapital: number;
  totalUncalledCapital: number;
  numberOfInvestors: number;
}

/**
 * Computes summary totals from an array of investor records.
 * - totalFundSize: sum of all investor totalCommitment values
 * - totalCalledCapital: sum of all calledCapital values
 * - totalUncalledCapital: sum of all remainingCommitment values
 * - numberOfInvestors: count of investor records
 */
export function computeSummaryTotals(investors: Investor[]): SummaryTotals {
  return {
    totalFundSize: investors.reduce((sum, inv) => sum + inv.totalCommitment, 0),
    totalCalledCapital: investors.reduce((sum, inv) => sum + inv.calledCapital, 0),
    totalUncalledCapital: investors.reduce((sum, inv) => sum + inv.remainingCommitment, 0),
    numberOfInvestors: investors.length,
  };
}
