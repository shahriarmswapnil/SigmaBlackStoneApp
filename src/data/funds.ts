/**
 * Sample Blackstone fund data.
 * Three distinct fund families covering Real Estate, Private Equity, and Credit.
 */

export interface Fund {
  id: string;
  name: string;
  abbreviation: string;
  assetClass: 'Real Estate' | 'Private Equity' | 'Credit';
  vintage: number;
  totalSize: number; // USD
}

export const funds: Fund[] = [
  {
    id: 'fund-001',
    name: 'Blackstone Real Estate Partners X',
    abbreviation: 'BREP X',
    assetClass: 'Real Estate',
    vintage: 2022,
    totalSize: 30_000_000_000,
  },
  {
    id: 'fund-002',
    name: 'Blackstone Capital Partners VIII',
    abbreviation: 'BCP VIII',
    assetClass: 'Private Equity',
    vintage: 2021,
    totalSize: 26_000_000_000,
  },
  {
    id: 'fund-003',
    name: 'Blackstone Credit Partners III',
    abbreviation: 'BxCredit III',
    assetClass: 'Credit',
    vintage: 2023,
    totalSize: 8_500_000_000,
  },
];
