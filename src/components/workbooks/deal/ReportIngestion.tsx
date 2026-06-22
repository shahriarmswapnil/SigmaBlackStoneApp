'use client';

/**
 * ReportIngestion tab for Deal Allocation Workbook.
 *
 * Displays controls to simulate running reports from operational systems:
 * - Trial Balance Report (from Aexeo)
 * - Active P&L Report (from Aexeo)
 * - Investor Capital Report (from Axi)
 *
 * Also provides a Client Static Data upload section with simulated
 * file upload and preview table.
 *
 * Requirements: 8.2, 8.3, 8.4
 */

import React, { useState } from 'react';
import DataTable from '@/components/shared/DataTable';
import { ColumnDef } from '@/types/ui';

// --- Sample report data ---

const trialBalanceColumns: ColumnDef[] = [
  { key: 'accountCode', label: 'Account Code', sortable: true },
  { key: 'accountName', label: 'Account Name', sortable: true },
  { key: 'debit', label: 'Debit', sortable: true, format: 'currency' },
  { key: 'credit', label: 'Credit', sortable: true, format: 'currency' },
  { key: 'balance', label: 'Net Balance', sortable: true, format: 'currency' },
  { key: 'fund', label: 'Fund', sortable: true },
];

const trialBalanceData = [
  { accountCode: '1010', accountName: 'Cash & Equivalents', debit: 45000000, credit: 0, balance: 45000000, fund: 'BREP X' },
  { accountCode: '1200', accountName: 'Investment Securities', debit: 2800000000, credit: 0, balance: 2800000000, fund: 'BREP X' },
  { accountCode: '2010', accountName: 'Accounts Payable', debit: 0, credit: 12500000, balance: -12500000, fund: 'BCP VIII' },
  { accountCode: '2200', accountName: 'Accrued Expenses', debit: 0, credit: 8750000, balance: -8750000, fund: 'BCP VIII' },
  { accountCode: '3010', accountName: 'Partner Capital', debit: 0, credit: 5200000000, balance: -5200000000, fund: 'BREP X' },
  { accountCode: '4010', accountName: 'Realized Gains', debit: 0, credit: 340000000, balance: -340000000, fund: 'BCP VIII' },
  { accountCode: '4020', accountName: 'Unrealized Gains', debit: 0, credit: 890000000, balance: -890000000, fund: 'Credit III' },
];

const activePnLColumns: ColumnDef[] = [
  { key: 'lineItem', label: 'Line Item', sortable: true },
  { key: 'category', label: 'Category', sortable: true },
  { key: 'currentMonth', label: 'Current Month', sortable: true, format: 'currency' },
  { key: 'ytd', label: 'Year-to-Date', sortable: true, format: 'currency' },
  { key: 'budget', label: 'Budget', sortable: true, format: 'currency' },
  { key: 'variance', label: 'Variance', sortable: true, format: 'currency' },
];

const activePnLData = [
  { lineItem: 'Management Fees', category: 'Revenue', currentMonth: 4200000, ytd: 42000000, budget: 40000000, variance: 2000000 },
  { lineItem: 'Performance Fees', category: 'Revenue', currentMonth: 12500000, ytd: 87500000, budget: 75000000, variance: 12500000 },
  { lineItem: 'Interest Income', category: 'Revenue', currentMonth: 1800000, ytd: 18000000, budget: 15000000, variance: 3000000 },
  { lineItem: 'Operating Expenses', category: 'Expense', currentMonth: -2100000, ytd: -21000000, budget: -24000000, variance: 3000000 },
  { lineItem: 'Legal & Compliance', category: 'Expense', currentMonth: -450000, ytd: -4500000, budget: -5000000, variance: 500000 },
  { lineItem: 'Depreciation', category: 'Expense', currentMonth: -320000, ytd: -3200000, budget: -3600000, variance: 400000 },
];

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
  { investorName: 'GIC Singapore', investorType: 'Sovereign Wealth Fund', commitment: 2000000000, calledCapital: 1600000000, distributions: 600000000, nav: 2400000000 },
  { investorName: 'Harvard Endowment', investorType: 'Endowment', commitment: 800000000, calledCapital: 640000000, distributions: 240000000, nav: 960000000 },
  { investorName: 'MetLife Insurance', investorType: 'Insurance Company', commitment: 500000000, calledCapital: 400000000, distributions: 150000000, nav: 600000000 },
  { investorName: 'Rockefeller Family Office', investorType: 'Family Office', commitment: 300000000, calledCapital: 240000000, distributions: 90000000, nav: 360000000 },
  { investorName: "Ontario Teachers'", investorType: 'Pension Fund', commitment: 1200000000, calledCapital: 960000000, distributions: 360000000, nav: 1440000000 },
];

// Client Static Data
const clientStaticColumns: ColumnDef[] = [
  { key: 'dataType', label: 'Data Type', sortable: true },
  { key: 'description', label: 'Description', sortable: true },
  { key: 'value', label: 'Value', sortable: true },
  { key: 'effectiveDate', label: 'Effective Date', sortable: true, format: 'date' },
  { key: 'source', label: 'Source', sortable: true },
];

const clientStaticData = [
  { dataType: 'NAV Price', description: 'BREP X Fund NAV per unit', value: '$142.85', effectiveDate: '2024-11-30', source: 'Blackstone' },
  { dataType: 'FX Rate', description: 'EUR/USD exchange rate', value: '1.0892', effectiveDate: '2024-11-30', source: 'Blackstone' },
  { dataType: 'Benchmark', description: 'MSCI Real Estate Index', value: '1,245.67', effectiveDate: '2024-11-30', source: 'Blackstone' },
  { dataType: 'NAV Price', description: 'BCP VIII Fund NAV per unit', value: '$98.42', effectiveDate: '2024-11-30', source: 'Blackstone' },
  { dataType: 'Hurdle Rate', description: 'Preferred return threshold', value: '8.00%', effectiveDate: '2024-01-01', source: 'Blackstone' },
];

type ReportType = 'trial-balance' | 'active-pnl' | 'investor-capital';

export default function ReportIngestion() {
  const [activeReports, setActiveReports] = useState<Set<ReportType>>(new Set());
  const [fileUploaded, setFileUploaded] = useState(false);

  const toggleReport = (report: ReportType) => {
    setActiveReports((prev) => {
      const next = new Set(prev);
      if (next.has(report)) {
        next.delete(report);
      } else {
        next.add(report);
      }
      return next;
    });
  };

  const handleFileUpload = () => {
    setFileUploaded(true);
  };

  return (
    <div className="space-y-8">
      {/* Report Source Section */}
      <section>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Report Sources</h3>
        <p className="text-sm text-gray-600 mb-4">
          Run reports from operational systems to ingest data for deal allocation calculations.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* Trial Balance Report */}
          <div className="border border-gray-200 rounded-lg p-4 bg-white">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-800">Trial Balance</h4>
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">Aexeo</span>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              Account-level debit/credit balances for the fund.
            </p>
            <button
              onClick={() => toggleReport('trial-balance')}
              className={`w-full px-4 py-2 text-sm font-medium rounded transition-colors ${
                activeReports.has('trial-balance')
                  ? 'bg-[#C9A84C] text-white hover:bg-[#b8993f]'
                  : 'bg-[#1B2A4A] text-white hover:bg-[#2a3d66]'
              }`}
            >
              {activeReports.has('trial-balance') ? '✓ Report Loaded' : 'Run Report'}
            </button>
          </div>

          {/* Active P&L Report */}
          <div className="border border-gray-200 rounded-lg p-4 bg-white">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-800">Active P&L</h4>
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">Aexeo</span>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              Income and expense activity for the fund over the period.
            </p>
            <button
              onClick={() => toggleReport('active-pnl')}
              className={`w-full px-4 py-2 text-sm font-medium rounded transition-colors ${
                activeReports.has('active-pnl')
                  ? 'bg-[#C9A84C] text-white hover:bg-[#b8993f]'
                  : 'bg-[#1B2A4A] text-white hover:bg-[#2a3d66]'
              }`}
            >
              {activeReports.has('active-pnl') ? '✓ Report Loaded' : 'Run Report'}
            </button>
          </div>

          {/* Investor Capital Report */}
          <div className="border border-gray-200 rounded-lg p-4 bg-white">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-800">Investor Capital</h4>
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">Axi</span>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              Investor capital account balances including commitments and NAV.
            </p>
            <button
              onClick={() => toggleReport('investor-capital')}
              className={`w-full px-4 py-2 text-sm font-medium rounded transition-colors ${
                activeReports.has('investor-capital')
                  ? 'bg-[#C9A84C] text-white hover:bg-[#b8993f]'
                  : 'bg-[#1B2A4A] text-white hover:bg-[#2a3d66]'
              }`}
            >
              {activeReports.has('investor-capital') ? '✓ Report Loaded' : 'Run Report'}
            </button>
          </div>
        </div>

        {/* Report Output Tables */}
        {activeReports.has('trial-balance') && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              Trial Balance Report — Aexeo
            </h4>
            <DataTable columns={trialBalanceColumns} data={trialBalanceData} />
          </div>
        )}

        {activeReports.has('active-pnl') && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              Active P&L Report — Aexeo
            </h4>
            <DataTable columns={activePnLColumns} data={activePnLData} />
          </div>
        )}

        {activeReports.has('investor-capital') && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              Investor Capital Report — Axi
            </h4>
            <DataTable columns={investorCapitalColumns} data={investorCapitalData} />
          </div>
        )}
      </section>

      {/* Client Static Data Section */}
      <section>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Client Static Data</h3>
        <p className="text-sm text-gray-600 mb-4">
          Upload pricing and reference data provided by Blackstone for deal allocation calculations.
        </p>

        <div className="border border-gray-200 rounded-lg p-4 bg-white mb-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Upload Static Data File
              </label>
              <div className="flex items-center gap-2">
                <div className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm text-gray-500 bg-gray-50">
                  {fileUploaded ? 'blackstone_static_data_nov2024.xlsx' : 'No file selected'}
                </div>
                <button
                  onClick={handleFileUpload}
                  className="px-4 py-2 text-sm font-medium bg-[#1B2A4A] text-white rounded hover:bg-[#2a3d66] transition-colors"
                >
                  {fileUploaded ? 'Replace File' : 'Choose File'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {fileUploaded && (
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              Preview — Client Static Data
            </h4>
            <DataTable columns={clientStaticColumns} data={clientStaticData} />
          </div>
        )}
      </section>
    </div>
  );
}
