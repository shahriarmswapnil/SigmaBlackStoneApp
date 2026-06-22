/**
 * Sample investor data representing typical Blackstone limited partners.
 * Covers pension funds, sovereign wealth funds, endowments, insurance companies, and family offices.
 */

import { Investor } from '../types/index';

export const investors: Investor[] = [
  {
    id: 'inv-001',
    name: 'CalPERS',
    type: 'Pension Fund',
    totalCommitment: 2_000_000_000,
    calledCapital: 1_400_000_000,
    remainingCommitment: 600_000_000,
    ownershipPercentage: 18.5,
    allocationStatus: 'Draft',
    allocations: [
      {
        spvName: 'BREP X SPV 1 LLC',
        dealName: 'Hudson Yards Tower Acquisition',
        allocationPercentage: 22.0,
        allocatedAmount: 330_000_000,
        status: 'Draft',
      },
      {
        spvName: 'BCP VIII SPV 1 LLC',
        dealName: 'Medline Industries Buyout',
        allocationPercentage: 15.0,
        allocatedAmount: 525_000_000,
        status: 'Draft',
      },
    ],
  },
  {
    id: 'inv-002',
    name: 'GIC Singapore',
    type: 'Sovereign Wealth Fund',
    totalCommitment: 1_500_000_000,
    calledCapital: 1_050_000_000,
    remainingCommitment: 450_000_000,
    ownershipPercentage: 15.2,
    allocationStatus: 'Draft',
    allocations: [
      {
        spvName: 'BREP X SPV 2 LLC',
        dealName: 'Hudson Yards Tower Acquisition',
        allocationPercentage: 18.0,
        allocatedAmount: 270_000_000,
        status: 'Draft',
      },
      {
        spvName: 'BxCredit III SPV 1 LLC',
        dealName: 'Apollo Senior Secured Lending Facility',
        allocationPercentage: 20.0,
        allocatedAmount: 140_000_000,
        status: 'Draft',
      },
    ],
  },
  {
    id: 'inv-003',
    name: 'Harvard Endowment',
    type: 'Endowment',
    totalCommitment: 800_000_000,
    calledCapital: 560_000_000,
    remainingCommitment: 240_000_000,
    ownershipPercentage: 10.8,
    allocationStatus: 'Draft',
    allocations: [
      {
        spvName: 'BCP VIII Holdings 1 Ltd',
        dealName: 'Medline Industries Buyout',
        allocationPercentage: 12.0,
        allocatedAmount: 420_000_000,
        status: 'Draft',
      },
    ],
  },
  {
    id: 'inv-004',
    name: 'MetLife Insurance',
    type: 'Insurance Company',
    totalCommitment: 1_200_000_000,
    calledCapital: 840_000_000,
    remainingCommitment: 360_000_000,
    ownershipPercentage: 12.5,
    allocationStatus: 'Draft',
    allocations: [
      {
        spvName: 'BREP X SPV 1 LLC',
        dealName: 'Logistics Portfolio Europe',
        allocationPercentage: 16.0,
        allocatedAmount: 128_000_000,
        status: 'Draft',
      },
      {
        spvName: 'BxCredit III Holdings 1 Ltd',
        dealName: 'Apollo Senior Secured Lending Facility',
        allocationPercentage: 14.0,
        allocatedAmount: 98_000_000,
        status: 'Draft',
      },
    ],
  },
  {
    id: 'inv-005',
    name: 'Rockefeller Family Office',
    type: 'Family Office',
    totalCommitment: 500_000_000,
    calledCapital: 350_000_000,
    remainingCommitment: 150_000_000,
    ownershipPercentage: 8.0,
    allocationStatus: 'Draft',
    allocations: [
      {
        spvName: 'BCP VIII SPV 2 LLC',
        dealName: 'Ancestry.com Recapitalization',
        allocationPercentage: 10.0,
        allocatedAmount: 75_000_000,
        status: 'Draft',
      },
    ],
  },
  {
    id: 'inv-006',
    name: "Ontario Teachers'",
    type: 'Pension Fund',
    totalCommitment: 1_800_000_000,
    calledCapital: 1_260_000_000,
    remainingCommitment: 540_000_000,
    ownershipPercentage: 16.0,
    allocationStatus: 'Draft',
    allocations: [
      {
        spvName: 'BREP X SPV 2 LLC',
        dealName: 'Hudson Yards Tower Acquisition',
        allocationPercentage: 20.0,
        allocatedAmount: 300_000_000,
        status: 'Draft',
      },
      {
        spvName: 'BCP VIII SPV 1 LLC',
        dealName: 'Medline Industries Buyout',
        allocationPercentage: 13.0,
        allocatedAmount: 455_000_000,
        status: 'Draft',
      },
    ],
  },
];
