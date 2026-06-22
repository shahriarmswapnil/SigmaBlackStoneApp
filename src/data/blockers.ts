/**
 * Sample blocker entity data — 42 entities total (14 per fund).
 * Naming convention: "[Fund Abbreviation] Blocker [N] LLC"
 * All start in "Draft" status with future SLA deadlines.
 */

import { BlockerEntity } from '../types/index';

/** Helper to generate a future SLA deadline date string */
function slaDate(dayOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  return date.toISOString().split('T')[0];
}

/** Investor pool used across blocker allocations */
const investorPool = [
  { investorId: 'inv-001', investorName: 'CalPERS' },
  { investorId: 'inv-002', investorName: 'GIC Singapore' },
  { investorId: 'inv-003', investorName: 'Harvard Endowment' },
  { investorId: 'inv-004', investorName: 'MetLife Insurance' },
  { investorId: 'inv-005', investorName: 'Rockefeller Family Office' },
  { investorId: 'inv-006', investorName: "Ontario Teachers'" },
];

/** Generate investor allocations for a blocker with evenly-split draft percentages */
function generateInvestorAllocations(
  blockerAmount: number,
  investorIndices: number[]
): BlockerEntity['investors'] {
  const percentageEach = Math.floor((10000 / investorIndices.length)) / 100;
  return investorIndices.map((idx) => ({
    investorId: investorPool[idx].investorId,
    investorName: investorPool[idx].investorName,
    allocationPercentage: percentageEach,
    allocatedAmount: Math.round(blockerAmount * (percentageEach / 100) * 100) / 100,
  }));
}

/** BREP X blockers (14 entities) */
const brepBlockers: BlockerEntity[] = Array.from({ length: 14 }, (_, i) => {
  const num = i + 1;
  const amount = 50_000_000 + i * 12_000_000;
  return {
    id: `blk-brep-${String(num).padStart(2, '0')}`,
    name: `BREP X Blocker ${num} LLC`,
    blockerType: 'US C-Corporation',
    underlyingSPV: i < 7 ? 'BREP X SPV 1 LLC' : 'BREP X SPV 2 LLC',
    slaDeadline: slaDate(7 + i * 2),
    allocationStatus: 'Draft' as const,
    allocatedAmount: amount,
    investors: generateInvestorAllocations(amount, [0, 1, 3, 5]),
  };
});

/** BCP VIII blockers (14 entities) */
const bcpBlockers: BlockerEntity[] = Array.from({ length: 14 }, (_, i) => {
  const num = i + 1;
  const amount = 40_000_000 + i * 10_000_000;
  return {
    id: `blk-bcp-${String(num).padStart(2, '0')}`,
    name: `BCP VIII Blocker ${num} LLC`,
    blockerType: 'US C-Corporation',
    underlyingSPV: i < 5 ? 'BCP VIII SPV 1 LLC' : i < 10 ? 'BCP VIII SPV 2 LLC' : 'BCP VIII Holdings 1 Ltd',
    slaDeadline: slaDate(5 + i * 2),
    allocationStatus: 'Draft' as const,
    allocatedAmount: amount,
    investors: generateInvestorAllocations(amount, [0, 2, 4, 5]),
  };
});

/** BxCredit III blockers (14 entities) */
const bxCreditBlockers: BlockerEntity[] = Array.from({ length: 14 }, (_, i) => {
  const num = i + 1;
  const amount = 20_000_000 + i * 5_000_000;
  return {
    id: `blk-bxc-${String(num).padStart(2, '0')}`,
    name: `BxCredit III Blocker ${num} LLC`,
    blockerType: 'US C-Corporation',
    underlyingSPV: i < 7 ? 'BxCredit III SPV 1 LLC' : 'BxCredit III Holdings 1 Ltd',
    slaDeadline: slaDate(10 + i * 2),
    allocationStatus: 'Draft' as const,
    allocatedAmount: amount,
    investors: generateInvestorAllocations(amount, [1, 2, 3, 4]),
  };
});

/** All 42 blocker entities */
export const blockerEntities: BlockerEntity[] = [
  ...brepBlockers,
  ...bcpBlockers,
  ...bxCreditBlockers,
];
