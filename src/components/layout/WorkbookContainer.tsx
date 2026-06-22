'use client';

/**
 * WorkbookContainer renders the active workbook's content area with a tab bar
 * at the bottom for switching between tabs within the current workbook.
 */

import React from 'react';
import { useAppState } from '@/state/AppStateContext';
import DealReportIngestion from '@/components/workbooks/deal/ReportIngestion';
import DealPreparerView from '@/components/workbooks/deal/DealPreparerView';
import AddNewSPVForm from '@/components/workbooks/spv-setup/AddNewSPVForm';
import InvestorReportIngestion from '@/components/workbooks/investor/ReportIngestion';
import InvestorPreparerView from '@/components/workbooks/investor/InvestorPreparerView';
import ViewSPVDetails from '@/components/workbooks/spv-setup/ViewSPVDetails';
import BlockerReportIngestion from '@/components/workbooks/blocker/ReportIngestion';
import BlockerPreparerView from '@/components/workbooks/blocker/BlockerPreparerView';
import BlockerAuditTrail from '@/components/workbooks/blocker/BlockerAuditTrail';
import BlockerApproverView from '@/components/workbooks/blocker/BlockerApproverView';
import InvestorAuditTrail from '@/components/workbooks/investor/InvestorAuditTrail';
import InvestorApproverView from '@/components/workbooks/investor/InvestorApproverView';
import DealAuditTrail from '@/components/workbooks/deal/DealAuditTrail';
import DealApproverView from '@/components/workbooks/deal/DealApproverView';
import ApproveSPVRequest from '@/components/workbooks/spv-setup/ApproveSPVRequest';

interface TabConfig {
  id: string;
  label: string;
}

interface WorkbookConfig {
  id: string;
  tabs: TabConfig[];
}

const workbookConfigs: WorkbookConfig[] = [
  {
    id: 'spv-setup',
    tabs: [
      { id: 'add-new-spv', label: 'Add New SPV Form' },
      { id: 'approve-spv', label: 'Approve New SPV Setup Request' },
      { id: 'view-spv', label: 'View Existing SPV Details' },
    ],
  },
  {
    id: 'blocker-allocation',
    tabs: [
      { id: 'report-ingestion', label: 'Report Ingestion' },
      { id: 'preparer-view', label: 'Blocker Allocation (Preparer View)' },
      { id: 'approver-view', label: 'Blocker Allocation (Approver View)' },
      { id: 'audit-trail', label: 'Audit Trail' },
    ],
  },
  {
    id: 'deal-allocation',
    tabs: [
      { id: 'report-ingestion', label: 'Report Ingestion' },
      { id: 'preparer-view', label: 'Deal Allocation (Preparer View)' },
      { id: 'approver-view', label: 'Deal Allocation (Approver View)' },
      { id: 'audit-trail', label: 'Audit Trail' },
    ],
  },
  {
    id: 'investor-allocation',
    tabs: [
      { id: 'report-ingestion', label: 'Report Ingestion' },
      { id: 'preparer-view', label: 'Investor Allocation (Preparer View)' },
      { id: 'approver-view', label: 'Investor Allocation (Approver View)' },
      { id: 'audit-trail', label: 'Audit Trail' },
    ],
  },
];

export default function WorkbookContainer() {
  const { state, dispatch } = useAppState();
  const { activeWorkbookId, activeTabByWorkbook } = state;

  const activeWorkbook = workbookConfigs.find((wb) => wb.id === activeWorkbookId);
  const activeTabId = activeTabByWorkbook[activeWorkbookId];

  if (!activeWorkbook) {
    return null;
  }

  const activeTab = activeWorkbook.tabs.find((tab) => tab.id === activeTabId);
  const activeTabLabel = activeTab?.label ?? activeWorkbook.tabs[0]?.label ?? '';

  const handleTabClick = (tabId: string) => {
    dispatch({
      type: 'SWITCH_TAB',
      payload: { workbookId: activeWorkbookId, tabId },
    });
  };

  /** Render tab content based on workbook + tab combination */
  const renderTabContent = () => {
    const key = `${activeWorkbookId}/${activeTabId}`;
    switch (key) {
      case 'spv-setup/add-new-spv':
        return <AddNewSPVForm />;
      case 'spv-setup/approve-spv':
        return <ApproveSPVRequest />;
      case 'spv-setup/view-spv':
        return <ViewSPVDetails />;
      case 'blocker-allocation/report-ingestion':
        return <BlockerReportIngestion />;
      case 'blocker-allocation/preparer-view':
        return <BlockerPreparerView />;
      case 'blocker-allocation/approver-view':
        return <BlockerApproverView />;
      case 'blocker-allocation/audit-trail':
        return <BlockerAuditTrail />;
      case 'deal-allocation/report-ingestion':
        return <DealReportIngestion />;
      case 'deal-allocation/preparer-view':
        return <DealPreparerView />;
      case 'deal-allocation/approver-view':
        return <DealApproverView />;
      case 'deal-allocation/audit-trail':
        return <DealAuditTrail />;
      case 'investor-allocation/report-ingestion':
        return <InvestorReportIngestion />;
      case 'investor-allocation/preparer-view':
        return <InvestorPreparerView />;
      case 'investor-allocation/approver-view':
        return <InvestorApproverView />;
      case 'investor-allocation/audit-trail':
        return <InvestorAuditTrail />;
      default:
        return (
          <div>
            <h2 className="text-lg font-semibold text-white">{activeTabLabel}</h2>
            <p className="text-gray-400 mt-2">Content will be rendered here.</p>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Tab content area */}
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          {renderTabContent()}
        </div>
      </div>

      {/* Tab bar at bottom — horizontally scrollable at compact viewports */}
      <div className="border-t border-gray-700 bg-[#1E1E1E] flex overflow-x-auto">
        {activeWorkbook.tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`px-3 xl:px-4 py-2 text-xs xl:text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-t-2 border-[#C9A84C] bg-[#2A2A2A] text-[#C9A84C]'
                  : 'border-t-2 border-transparent text-gray-400 hover:text-gray-200 hover:bg-[#2A2A2A]'
              }`}
              aria-selected={isActive}
              role="tab"
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export { workbookConfigs };
export type { TabConfig, WorkbookConfig };
