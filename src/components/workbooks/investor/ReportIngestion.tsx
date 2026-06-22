'use client';

/**
 * ReportIngestion tab for the Investor Allocation workbook.
 *
 * Displays controls to simulate running three report types:
 * - Trial Balance Report (from Aexeo)
 * - Active P&L Report (from Aexeo)
 * - Investor Capital Report (from Axi)
 *
 * Also includes a Client Static Data upload section with preview table.
 *
 * Requirements: 9.2, 9.3, 9.4
 */

import React, { useState } from 'react';
import DataTable from '@/components/shared/DataTable';
import { ColumnDef } from '@/types/ui';

// --- Trial Balance Report Data ---
const trialBalanceColumns: ColumnDef[] = [
  { key: 'accountCode', label: 'Account Code', sortable: true },
  { key: 'accountName', label: 'Account Name', sortable: true },
  { key: 'fundName', label: 'Fund', sortable: true },
  { key: 'debit', label: 'Debit', sortable: true, format: 'currency' },
  { key: 'credit', label: 'Credit', sortable: true, format: 'currency' },
  { key: 'netBalance', label: 'Net Balance', sortable: true, format: 'currency' },
];

const trialBalanceData = [
  { accountCode: '1010', accountName: 'Cash & Cash Equivalents', fundName: 'BREP X', debit: 45000000, credit: 0, netBalance: 45000000 },
  { accountCode: '1200', accountName: 'Investment in Real Estate', fundName: 'BREP X', debit: 2500000000, credit: 0, netBalance: 2500000000 },
  { accountCode: '2010', accountName: 'Accounts Payable', fundName: 'BCP VIII', debit: 0, credit: 12500000, netBalance: -12500000 },
  { accountCode: '3010', accountName: 'Partners Capital', fundName: 'BCP VIII', debit: 0, credit: 850000000, netBalance: -850000000 },
  { accountCode: '4010', accountName: 'Investment Income', fundName: 'BCredit III', debit: 0, credit: 67000000, netBalance: -67000000 },
  { accountCode: '5010', accountName: 'Management Fees', fundName: 'BREP X', debit: 18500000, credit: 0, netBalance: 18500000 },
  { accountCode: '1300', accountName: 'Private Equity Holdings', fundName: 'BCP VIII', debit: 1800000000, credit: 0, netBalance: 1800000000 },
];

// --- Active P&L Report Data ---
const activePnLColumns: ColumnDef[] = [
  { key: 'lineItem', label: 'Line Item', sortable: true },
  { key: 'category', label: 'Category', sortable: true },
  { key: 'fundName', label: 'Fund', sortable: true },
  { key: 'currentPeriod', label: 'Current Period', sortable: true, format: 'currency' },
  { key: 'yearToDate', label: 'Year to Date', sortable: true, format: 'currency' },
  { key: 'priorYear', label: 'Prior Year', sortable: true, format: 'currency' },
];

const activePnLData = [
  { lineItem: 'Realized Gains - Real Estate', category: 'Income', fundName: 'BREP X', currentPeriod: 125000000, yearToDate: 890000000, priorYear: 750000000 },
  { lineItem: 'Unrealized Gains - PE', category: 'Income', fundName: 'BCP VIII', currentPeriod: 85000000, yearToDate: 520000000, priorYear: 410000000 },
  { lineItem: 'Interest Income', category: 'Income', fundName: 'BCredit III', currentPeriod: 42000000, yearToDate: 315000000, priorYear: 280000000 },
  { lineItem: 'Management Fee Expense', category: 'Expense', fundName: 'BREP X', currentPeriod: -18500000, yearToDate: -111000000, priorYear: -105000000 },
  { lineItem: 'Performance Fee Expense', category: 'Expense', fundName: 'BCP VIII', currentPeriod: -12000000, yearToDate: -96000000, priorYear: -82000000 },
  { lineItem: 'Fund Operating Expenses', category: 'Expense', fundName: 'BCredit III', currentPeriod: -3200000, yearToDate: -19200000, priorYear: -17500000 },
];

// --- Investor Capital Report Data ---
const investorCapitalColumns: ColumnDef[] = [
  { key: 'investorName', label: 'Investor Name', sortable: true },
  { key: 'investorType', label: 'Investor Type', sortable: true },
  { key: 'commitment', label: 'Total Commitment', sortable: true, format: 'currency' },
  { key: 'calledCapital', label: 'Called Capital', sortable: true, format: 'currency' },
  { key: 'distributions', label: 'Distributions', sortable: true, format: 'currency' },
  { key: 'nav', label: 'NAV', sortable: true, format: 'currency' },
];

const investorCapitalData = [
  { investorName: 'CalPERS', investorType: 'Pension Fund', commitment: 1500000000, calledCapital: 1200000000, distributions: 450000000, nav: 1850000000 },
  { investorName: 'GIC Singapore', investorType: 'Sovereign Wealth Fund', commitment: 2000000000, calledCapital: 1600000000, distributions: 620000000, nav: 2400000000 },
  { investorName: 'Harvard Endowment', investorType: 'Endowment', commitment: 750000000, calledCapital: 600000000, distributions: 225000000, nav: 920000000 },
  { investorName: 'MetLife Insurance', investorType: 'Insurance Company', commitment: 500000000, calledCapital: 400000000, distributions: 150000000, nav: 610000000 },
  { investorName: 'Rockefeller Family Office', investorType: 'Family Office', commitment: 250000000, calledCapital: 200000000, distributions: 75000000, nav: 305000000 },
  { investorName: 'Ontario Teachers Pension', investorType: 'Pension Fund', commitment: 1200000000, calledCapital: 960000000, distributions: 360000000, nav: 1450000000 },
];

// --- Client Static Data ---
const clientStaticColumns: ColumnDef[] = [
  { key: 'dataType', label: 'Data Type', sortable: true },
  { key: 'source', label: 'Source', sortable: true },
  { key: 'effectiveDate', label: 'Effective Date', sortable: true, format: 'date' },
  { key: 'value', label: 'Value', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
];

const clientStaticData = [
  { dataType: 'NAV per Share', source: 'Blackstone Pricing', effectiveDate: '2024-11-30', value: '$142.85', status: 'Confirmed' },
  { dataType: 'Investor Share Class', source: 'Blackstone Ops', effectiveDate: '2024-11-30', value: 'Class A / Class B', status: 'Confirmed' },
  { dataType: 'Distribution Rate', source: 'Blackstone Treasury', effectiveDate: '2024-11-30', value: '4.25%', status: 'Confirmed' },
  { dataType: 'Performance Benchmark', source: 'Blackstone Analytics', effectiveDate: '2024-11-30', value: 'S&P 500 + 300bps', status: 'Pending Review' },
  { dataType: 'Capital Call Schedule', source: 'Blackstone Investor Svcs', effectiveDate: '2024-12-15', value: 'Q4 Final Call', status: 'Confirmed' },
];

export default function ReportIngestion() {
  const [activeReport, setActiveReport] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      {/* Report Ingestion Section */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Report Ingestion — Investor Allocation
        </h3>
        <p className="text-sm text-gray-600 mb-6">
          Run reports from operational systems to ingest data for investor allocation calculations.
        </p>

        {/* Report Buttons */}
        <div className="flex flex-wrap gap-4 mb-6">
          <button
            onClick={() => setActiveReport(activeReport === 'trial-balance' ? null : 'trial-balance')}
            className={`px-4 py-2 rounded font-medium text-sm transition-colors ${
              activeReport === 'trial-balance'
                ? 'bg-[#C9A84C] text-white'
                : 'bg-[#1B2A4A] text-white hover:bg-[#2A3D5E]'
            }`}
          >
            Run Trial Balance Report
          </button>
          <button
            onClick={() => setActiveReport(activeReport === 'active-pnl' ? null : 'active-pnl')}
            className={`px-4 py-2 rounded font-medium text-sm transition-colors ${
              activeReport === 'active-pnl'
                ? 'bg-[#C9A84C] text-white'
                : 'bg-[#1B2A4A] text-white hover:bg-[#2A3D5E]'
            }`}
          >
            Run Active P&L Report
          </button>
          <button
            onClick={() => setActiveReport(activeReport === 'investor-capital' ? null : 'investor-capital')}
            className={`px-4 py-2 rounded font-medium text-sm transition-colors ${
              activeReport === 'investor-capital'
                ? 'bg-[#C9A84C] text-white'
                : 'bg-[#1B2A4A] text-white hover:bg-[#2A3D5E]'
            }`}
          >
            Run Investor Capital Report
          </button>
        </div>

        {/* Report Output Tables */}
        {activeReport === 'trial-balance' && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              Trial Balance Report — Aexeo
            </h4>
            <p className="text-xs text-gray-500 mb-3">
              Account-level debit/credit balances for the current allocation period.
            </p>
            <DataTable columns={trialBalanceColumns} data={trialBalanceData} />
          </div>
        )}

        {activeReport === 'active-pnl' && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              Active P&L Report — Aexeo
            </h4>
            <p className="text-xs text-gray-500 mb-3">
              Income and expense line items for the current allocation period.
            </p>
            <DataTable columns={activePnLColumns} data={activePnLData} />
          </div>
        )}

        {activeReport === 'investor-capital' && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              Investor Capital Report — Axi
            </h4>
            <p className="text-xs text-gray-500 mb-3">
              Investor capital account balances including commitments, contributions, distributions, and NAV.
            </p>
            <DataTable columns={investorCapitalColumns} data={investorCapitalData} />
          </div>
        )}
      </div>

      {/* Client Static Data Section */}
      <div className="border-t border-gray-200 pt-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Client Static Data
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Upload pricing and reference data provided by Blackstone for investor allocation calculations.
        </p>

        {/* Simulated File Upload Control */}
        <div className="flex items-center gap-4 mb-4">
          <label className="px-4 py-2 bg-[#1B2A4A] text-white rounded font-medium text-sm cursor-pointer hover:bg-[#2A3D5E] transition-colors">
            Choose File
            <input type="file" className="hidden" disabled />
          </label>
          <span className="text-sm text-gray-500">
            blackstone_investor_static_data_nov2024.xlsx
          </span>
        </div>

        {/* Preview DataTable of ingested static data */}
        <DataTable columns={clientStaticColumns} data={clientStaticData} />
      </div>
    </div>
  );
}
