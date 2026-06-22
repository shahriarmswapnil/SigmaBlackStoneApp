/**
 * Sample deal data representing typical Blackstone investments across asset classes.
 * Deal sizes range from $50M to $5B as required.
 */

import { Deal } from '../types/index';

export const deals: Deal[] = [
  {
    id: 'deal-001',
    name: 'Hudson Yards Tower Acquisition',
    assetClass: 'Real Estate',
    totalDealSize: 1_500_000_000,
    closeDate: '2024-06-30',
    allocationStatus: 'Draft',
    allocationPercentageTotal: 0,
    entities: [
      {
        entityId: 'spv-001',
        entityName: 'BREP X SPV 1 LLC',
        entityType: 'Holding Company',
        allocationPercentage: 45.0,
        allocatedAmount: 675_000_000,
      },
      {
        entityId: 'spv-002',
        entityName: 'BREP X SPV 2 LLC',
        entityType: 'Blocker Entity',
        allocationPercentage: 35.0,
        allocatedAmount: 525_000_000,
      },
      {
        entityId: 'blk-brep-01',
        entityName: 'BREP X Blocker 1 LLC',
        entityType: 'Blocker Entity',
        allocationPercentage: 20.0,
        allocatedAmount: 300_000_000,
      },
    ],
  },
  {
    id: 'deal-002',
    name: 'Logistics Portfolio Europe',
    assetClass: 'Real Estate',
    totalDealSize: 800_000_000,
    closeDate: '2024-08-15',
    allocationStatus: 'Draft',
    allocationPercentageTotal: 0,
    entities: [
      {
        entityId: 'spv-001',
        entityName: 'BREP X SPV 1 LLC',
        entityType: 'Holding Company',
        allocationPercentage: 60.0,
        allocatedAmount: 480_000_000,
      },
      {
        entityId: 'spv-002',
        entityName: 'BREP X SPV 2 LLC',
        entityType: 'Blocker Entity',
        allocationPercentage: 40.0,
        allocatedAmount: 320_000_000,
      },
    ],
  },
  {
    id: 'deal-003',
    name: 'Medline Industries Buyout',
    assetClass: 'Private Equity',
    totalDealSize: 3_500_000_000,
    closeDate: '2024-04-20',
    allocationStatus: 'Draft',
    allocationPercentageTotal: 0,
    entities: [
      {
        entityId: 'spv-003',
        entityName: 'BCP VIII SPV 1 LLC',
        entityType: 'Holding Company',
        allocationPercentage: 50.0,
        allocatedAmount: 1_750_000_000,
      },
      {
        entityId: 'spv-004',
        entityName: 'BCP VIII SPV 2 LLC',
        entityType: 'Co-Investment Vehicle',
        allocationPercentage: 25.0,
        allocatedAmount: 875_000_000,
      },
      {
        entityId: 'spv-005',
        entityName: 'BCP VIII Holdings 1 Ltd',
        entityType: 'Feeder Fund',
        allocationPercentage: 25.0,
        allocatedAmount: 875_000_000,
      },
    ],
  },
  {
    id: 'deal-004',
    name: 'Ancestry.com Recapitalization',
    assetClass: 'Private Equity',
    totalDealSize: 750_000_000,
    closeDate: '2024-09-01',
    allocationStatus: 'Draft',
    allocationPercentageTotal: 0,
    entities: [
      {
        entityId: 'spv-003',
        entityName: 'BCP VIII SPV 1 LLC',
        entityType: 'Holding Company',
        allocationPercentage: 40.0,
        allocatedAmount: 300_000_000,
      },
      {
        entityId: 'spv-004',
        entityName: 'BCP VIII SPV 2 LLC',
        entityType: 'Co-Investment Vehicle',
        allocationPercentage: 60.0,
        allocatedAmount: 450_000_000,
      },
    ],
  },
  {
    id: 'deal-005',
    name: 'Apollo Senior Secured Lending Facility',
    assetClass: 'Credit',
    totalDealSize: 700_000_000,
    closeDate: '2024-07-10',
    allocationStatus: 'Draft',
    allocationPercentageTotal: 0,
    entities: [
      {
        entityId: 'spv-006',
        entityName: 'BxCredit III SPV 1 LLC',
        entityType: 'Holding Company',
        allocationPercentage: 55.0,
        allocatedAmount: 385_000_000,
      },
      {
        entityId: 'spv-007',
        entityName: 'BxCredit III Holdings 1 Ltd',
        entityType: 'Blocker Entity',
        allocationPercentage: 45.0,
        allocatedAmount: 315_000_000,
      },
    ],
  },
];
