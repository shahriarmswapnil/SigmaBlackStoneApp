'use client';

import { useState } from 'react';
import DataTable from '@/components/shared/DataTable';
import { ColumnDef } from '@/types/ui';

/**
 * Report Ingestion tab for the Blocker Allocation workbook.
 *
 * Provides controls to simulate running:
 * - Trial Balance Report (from Aexeo)
 * - Active P&L Report (from Aexeo)
 * - Investor Capital Report (from Axi)
 *
 * Also includes a Client Static Data section with simulated file upload
 * and preview DataTable.
 *
 * Requirements: 7.2, 7.3, 7.4
 */

// --- Trial Balance Report ---
const trialBalanceColumns: ColumnDef[] = [
  { key: 'accountCode', label: 'Account Code', sortable: true },
  { key: 'accountName', label: 'Account Name', sortable: true },
  { key: 'debit', label: 'Debit', sortable: true, format: 'currency' },
  { key: 'credit', label: 'Credit', sortable: true, format: 'currency' },
  { key: 'netBalance', label: 'Net Balance', sortable: true, format: 'currency' },
];

const trialBalanceData = [
  { accountCode: '1010', accountName: 'Cash & Equivalents', debit: 15250000, credit: 0, netBalance: 15250000 },
  { accountCode: '1200', accountName: 'Investments at Fair Value', debit: 487500000, credit: 0, netBalance: 487500000 },
  { accountCode: '2010', accountName: 'Accounts Payable', debit: 0, credit: 3420000, netBalance: -3420000 },
  { accountCode: '3010', accountName: 'Partners Capital', debit: 0, credit: 495000000, netBalance: -495000000 },
  { accountCode: '4010', accountName: 'Investment Income', debit: 0, credit: 12750000, netBalance: -12750000 },
  { accountCode: '5010', accountName: 'Management Fees', debit: 4870000, credit: 0, netBalance: 4870000 },
  { accountCode: '5020', accountName: 'Performance Allocation', debit: 3550000, credit: 0, netBalance: 3550000 },
];

// --- Active P&L Report ---
const activePnLColumns: ColumnDef[] = [
  { key: 'category', label: 'Category', sortable: true },
  { key: 'lineItem', label: 'Line Item', sortable: true },
  { key: 'periodAmount', label: 'Period Amount', sortable: true, format: 'currency' },
  { key: 'ytdAmount', label: 'YTD Amount', sortable: true, format: 'currency' },
];

const activePnLData = [
  { category: 'Revenue', lineItem: 'Realized Gains on Investments', periodAmount: 5200000, ytdAmount: 28400000 },
  { category: 'Revenue', lineItem: 'Unrealized Gains on Investments', periodAmount: 3150000, ytdAmount: 15800000 },
  { category: 'Revenue', lineItem: 'Interest Income', periodAmount: 890000, ytdAmount: 5340000 },
  { category: 'Revenue', lineItem: 'Dividend Income', periodAmount: 420000, ytdAmount: 2520000 },
  { category: 'Expense', lineItem: 'Management Fees', periodAmount: -1620000, ytdAmount: -9720000 },
  { category: 'Expense', lineItem: 'Administrative Expenses', periodAmount: -285000, ytdAmount: -1710000 },
  { category: 'Expense', lineItem: 'Legal & Professional Fees', periodAmount: -175000, ytdAmount: -1050000 },
];

// --- Investor Capital Report ---
const investorCapitalColumns: ColumnDef[] = [
  { key: 'investorName', label: 'Investor Name', sortable: true },
  { key: 'commitment', label: 'Commitment', sortable: true, format: 'currency' },
  { key: 'contributions', label: 'Contributions', sortable: true, format: 'currency' },
  { key: 'distributions', label: 'Distributions', sortable: true, format: 'currency' },
  { key: 'nav', label: 'NAV', sortable: true, format: 'currency' },
];

const investorCapitalData = [
  { investorName: 'CalPERS', commitment: 750000000, contributions: 625000000, distributions: 180000000, nav: 520000000 },
  { investorName: 'GIC Singapore', commitment: 500000000, contributions: 420000000, distributions: 95000000, nav: 385000000 },
  { investorName: 'Harvard Endowment', commitment: 300000000, contributions: 255000000, distributions: 62000000, nav: 228000000 },
  { investorName: 'MetLife Insurance', commitment: 200000000, contributions: 168000000, distributions: 45000000, nav: 148000000 },
  { investorName: 'Rockefeller Family Office', commitment: 150000000, contributions: 127500000, distributions: 32000000, nav: 112000000 },
  { investorName: 'Ontario Teachers\' Pension', commitment: 400000000, contributions: 340000000, distributions: 78000000, nav: 305000000 },
];

// --- Client Static Data ---
const clientStaticDataColumns: ColumnDef[] = [
  { key: 'dataType', label: 'Data Type', sortable: true },
  { key: 'source', label: 'Source', sortable: true },
  { key: 'value', label: 'Value', sortable: true },
  { key: 'asOfDate', label: 'As Of Date', sortable: true, format: 'date' },
];

const clientStaticData = [
  { dataType: 'NAV per Share', source: 'Blackstone Valuation', value: '$142.57', asOfDate: '2024-11-30' },
  { dataType: 'FX Rate (EUR/USD)', source: 'Bloomberg Terminal', value: '1.0892', asOfDate: '2024-11-30' },
  { dataType: 'FX Rate (GBP/USD)', source: 'Bloomberg Terminal', value: '1.2634', asOfDate: '2024-11-30' },
  { dataType: 'Benchmark Rate (SOFR)', source: 'Federal Reserve', value: '5.33%', asOfDate: '2024-11-29' },
  { dataType: 'Property Valuation Index', source: 'Blackstone Real Estate', value: '108.4', asOfDate: '2024-11-30' },
  { dataType: 'Credit Spread Adjustment', source: 'Blackstone Credit', value: '2.15%', asOfDate: '2024-11-30' },
];

export default function ReportIngestion() {
  const [activeReport, setActiveReport] = useState<string | null>(null);
  const [fileUploaded, setFileUploaded] = useState(false);

  const handleRunReport = (reportType: string) => {
    setActiveReport(reportType);
  };

  const handleFileUpload = () => {
    setFileUploaded(true);
  };

  return (
    <div className="space-y-8">
      {/* Report Ingestion Section */}
      <section>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Report Ingestion — Operational Systems
        </h3>
        <p className="text-sm text-gray-600 mb-6">
          Run reports from Aexeo and Axi to ingest financial data for the current allocation period.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* Trial Balance */}
          <div className="border border-gray-200 rounded-lg p-4 bg-white">
            <h4 className="font-medium text-gray-700 mb-1">Trial Balance</h4>
            <p className="text-xs text-gray-500 mb-3">Source: Aexeo</p>
            <button
              onClick={() => handleRunReport('trial-balance')}
              className={`w-full px-4 py-2 text-sm font-medium rounded transition-colors ${
                activeReport === 'trial-balance'
                  ? 'bg-citco-gold text-citco-navy'
                  : 'bg-citco-navy text-white hover:bg-citco-navy/90'
              }`}
            >
              Run Report
            </button>
          </div>

          {/* Active P&L */}
          <div className="border border-gray-200 rounded-lg p-4 bg-white">
            <h4 className="font-medium text-gray-700 mb-1">Active P&L</h4>
            <p className="text-xs text-gray-500 mb-3">Source: Aexeo</p>
            <button
              onClick={() => handleRunReport('active-pnl')}
              className={`w-full px-4 py-2 text-sm font-medium rounded transition-colors ${
                activeReport === 'active-pnl'
                  ? 'bg-citco-gold text-citco-navy'
                  : 'bg-citco-navy text-white hover:bg-citco-navy/90'
              }`}
            >
              Run Report
            </button>
          </div>

          {/* Investor Capital */}
          <div className="border border-gray-200 rounded-lg p-4 bg-white">
            <h4 className="font-medium text-gray-700 mb-1">Investor Capital</h4>
            <p className="text-xs text-gray-500 mb-3">Source: Axi</p>
            <button
              onClick={() => handleRunReport('investor-capital')}
              className={`w-full px-4 py-2 text-sm font-medium rounded transition-colors ${
                activeReport === 'investor-capital'
                  ? 'bg-citco-gold text-citco-navy'
                  : 'bg-citco-navy text-white hover:bg-citco-navy/90'
              }`}
            >
              Run Report
            </button>
          </div>
        </div>

        {/* Report Output */}
        {activeReport === 'trial-balance' && (
          <div className="mt-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              Trial Balance Report — Aexeo
            </h4>
            <DataTable columns={trialBalanceColumns} data={trialBalanceData} />
          </div>
        )}

        {activeReport === 'active-pnl' && (
          <div className="mt-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              Active P&L Report — Aexeo
            </h4>
            <DataTable columns={activePnLColumns} data={activePnLData} />
          </div>
        )}

        {activeReport === 'investor-capital' && (
          <div className="mt-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              Investor Capital Report — Axi
            </h4>
            <DataTable columns={investorCapitalColumns} data={investorCapitalData} />
          </div>
        )}
      </section>

      {/* Client Static Data Section */}
      <section>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Client Static Data
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Upload pricing and reference data provided by Blackstone for the current allocation period.
        </p>

        <div className="border border-gray-200 rounded-lg p-4 bg-white mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Static Data File
          </label>
          <div className="flex items-center gap-4">
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileUpload}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-medium file:bg-citco-navy file:text-white hover:file:bg-citco-navy/90 file:cursor-pointer"
            />
            {fileUploaded && (
              <span className="text-sm text-green-600 font-medium whitespace-nowrap">
                ✓ File uploaded
              </span>
            )}
          </div>
        </div>

        {/* Always show the preview table with static data */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">
            Ingested Static Data Preview
          </h4>
          <DataTable columns={clientStaticDataColumns} data={clientStaticData} />
        </div>
      </section>
    </div>
  );
}
