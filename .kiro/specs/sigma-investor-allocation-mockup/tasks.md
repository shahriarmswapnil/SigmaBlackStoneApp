# Implementation Plan: Sigma Investor Allocation Mockup

## Overview

This plan implements a static Next.js 14 web application simulating Sigma Computing workbook interfaces for CITCO's investor allocation workflows. The implementation follows an incremental approach: project scaffolding → shared components → state management → individual workbooks → workflow gating → testing → responsive polish. Each task builds on prior work and ends with integrated, functional code.

## Tasks

- [x] 1. Project setup, configuration, and sample data
  - [x] 1.1 Initialize Next.js 14 project with TypeScript, Tailwind CSS, and static export
    - Run `npx create-next-app@14` with TypeScript and Tailwind CSS options
    - Configure `next.config.ts` with `output: 'export'` and `images: { unoptimized: true }`
    - Set up Tailwind config with CITCO brand colors: primary dark navy (#1B2A4A), accent gold (#C9A84C), content background white, text dark gray (#333333)
    - Configure sans-serif font family (Inter) with minimum body 14px, heading 18px
    - Install dev dependencies: `vitest`, `@testing-library/react`, `fast-check`, `jsdom`
    - Configure `vitest.config.ts` with jsdom environment
    - _Requirements: 2.1, 2.2, 2.3, 2.5, 12.1_

  - [x] 1.2 Create TypeScript data models and type definitions
    - Create `src/types/index.ts` with all interfaces: `SPV`, `BlockerEntity`, `BlockerInvestorAllocation`, `Deal`, `DealEntityAllocation`, `Investor`, `InvestorAllocationDetail`, `AllocationStatus`, `AuditEntry`, `SPVRequest`
    - Create `src/types/ui.ts` with UI interfaces: `WorkbookConfig`, `TabConfig`, `ColumnDef`, `ControlConfig`, `FieldConfig`, `ActionButton`, `DetailField`
    - Create `src/types/state.ts` with `AppState` interface and action types
    - _Requirements: 7.6, 8.6, 9.7, 11.1–11.7_

  - [x] 1.3 Create sample data files with realistic Blackstone/CITCO content
    - Create `src/data/funds.ts` with 3 Blackstone fund entries (Real Estate Partners X, Capital Partners VIII, Credit Partners III)
    - Create `src/data/spvs.ts` with 5+ SPV records following naming pattern "[Fund] SPV [N] LLC" or "[Fund] Holdings [N] Ltd"
    - Create `src/data/blockers.ts` with 42 blocker entities (14 per fund), SLA deadlines, and initial "Draft" statuses
    - Create `src/data/deals.ts` with 4+ deals (real estate, private equity, credit) sized $50M–$5B
    - Create `src/data/investors.ts` with 6+ investors (CalPERS, GIC Singapore, Harvard Endowment, MetLife Insurance, Rockefeller Family Office, Ontario Teachers')
    - Create `src/data/spvRequests.ts` with 3+ pending SPV requests
    - Create `src/data/auditTrail.ts` with initial sample audit entries
    - Ensure referential consistency: fund names, SPV names, and investor names match across all data files
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.7_

  - [x] 1.4 Implement utility functions (allocation calculation, SLA, formatting)
    - Create `src/utils/allocation.ts` with `recalculateAllocations`, `validateAllocationTotal`, `roundToTwoDecimals`
    - Create `src/utils/sla.ts` with `calculateSLAStatus`, `getBusinessDaysBetween`, `SLAStatus` type
    - Create `src/utils/format.ts` with `formatCurrency` function using `Intl.NumberFormat`
    - Create `src/utils/filters.ts` with `filterByStatus`, `filterByField` helper functions
    - Create `src/utils/workflow.ts` with `determineWorkflowPhase`, `computeSummaryTotals` functions
    - _Requirements: 7.8, 7.9, 8.10, 8.11, 9.11, 9.12, 10.1, 10.5, 10.6, 11.6_

  - [x] 1.5 Write property tests for utility functions (Properties 4, 5, 14, 15, 16)
    - **Property 4: Allocation recalculation correctness** — For any non-negative totalAmount and valid percentages (0–100), verify `recalculateAllocations` produces amounts equal to `roundToTwoDecimals(totalAmount × percentage / 100)`
    - **Validates: Requirements 7.8, 8.10, 9.11**
    - **Property 5: Allocation total validation** — For any array of percentages, verify `validateAllocationTotal` returns valid:false when sum ≠ 100.00 (rounded) with correct message, valid:true when sum = 100.00
    - **Validates: Requirements 7.9, 8.11, 9.12**
    - **Property 14: SLA status calculation** — For any pair of dates, verify `calculateSLAStatus` returns correct status based on business-day distance
    - **Validates: Requirements 10.5**
    - **Property 15: SLA dashboard counts partition** — For any SLA status assignment across 42 entities, verify on-track + at-risk + overdue = 42
    - **Validates: Requirements 10.6**
    - **Property 16: Currency formatting correctness** — For any non-negative number, verify `formatCurrency` output starts with "$", uses comma separators, and has exactly 2 decimal digits
    - **Validates: Requirements 11.6**

  - [x] 1.6 Write property tests for filtering and workflow logic (Properties 6, 8, 9, 10, 11)
    - **Property 6: Approver view status filtering** — For any array of mixed-status entities, filtering for approver view returns exactly those with "Submitted" status
    - **Validates: Requirements 7.11, 8.14, 9.14**
    - **Property 8: Data table filter correctness** — For any filter value, every result row matches and no matching rows are excluded
    - **Validates: Requirements 6.3, 7.18**
    - **Property 9: Submit action only for Draft** — For any non-Draft entity, submit action is rejected/disabled
    - **Validates: Requirements 8.13**
    - **Property 10: Investor summary totals** — For any investor set, summary totals equal correct aggregations
    - **Validates: Requirements 9.6**
    - **Property 11: Workflow phase state determination** — For any crystallization counts/booleans, phase states are correctly derived
    - **Validates: Requirements 10.1**

- [x] 2. Checkpoint - Ensure project builds and utility tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 3. Shared UI components
  - [x] 3.1 Implement DataTable component
    - Create `src/components/shared/DataTable.tsx`
    - Render header row with column labels and sort direction icons (visual only, non-functional clicks)
    - Render data rows with column alignment and text formatting (currency, percentage, date, text)
    - Support `onRowClick` callback with row selection highlighting (gold accent border)
    - Support `rowHighlight` prop for conditional row background colors (amber for at-risk, red for overdue SLA)
    - Style with distinct header row background, column borders, alternating row colors
    - _Requirements: 3.1, 3.2, 10.5_

  - [x] 3.2 Implement InputTable component
    - Create `src/components/shared/InputTable.tsx`
    - Render editable cells with visible cell borders differentiating from DataTable
    - Implement cursor change to text-editing cursor on hover, highlighted border on focus
    - Percentage fields constrained to 0.00–100.00, clamped on blur
    - Trigger `onChange` callback on value change for recalculation
    - Support `disabled` prop that renders all cells as read-only with dimmed styling
    - _Requirements: 3.3, 7.7, 8.9, 9.10_

  - [x] 3.3 Implement ControlBar component
    - Create `src/components/shared/ControlBar.tsx`
    - Render dropdowns, date pickers, and text inputs in horizontal toolbar layout
    - Support `disabled` prop to visually dim and disable all controls
    - Position above main content within each tab
    - _Requirements: 3.4, 7.5, 8.5, 9.5_

  - [x] 3.4 Implement FormBuilder component
    - Create `src/components/shared/FormBuilder.tsx`
    - Render labeled input fields (text, dropdown, datepicker, textarea) with section groupings
    - Implement required field validation with visual indicator (asterisk) and inline error messages
    - Render submit button at bottom of form
    - Support maxLength constraints on text inputs and textareas
    - _Requirements: 3.5, 4.1, 4.3, 4.5_

  - [x] 3.5 Implement DetailPanel component
    - Create `src/components/shared/DetailPanel.tsx`
    - Render as slide-out or inline panel with title, field labels/values, and close button
    - Support action buttons (Approve, Reject, Return to Preparer) with variant styling
    - Support `requiresComment` on action buttons to show comment field before confirming
    - _Requirements: 5.3, 6.4, 7.12_

  - [x] 3.6 Implement WorkflowIndicator component
    - Create `src/components/shared/WorkflowIndicator.tsx`
    - Three-phase horizontal indicator: Blockers (X/42 crystallized) → Deals → Investors
    - Each phase shows "Not Started", "In Progress", or "Complete" with appropriate styling
    - Place in header area
    - _Requirements: 10.1_

  - [x] 3.7 Write property tests for DataTable and FormBuilder rendering (Properties 2, 3)
    - **Property 2: DataTable renders one header cell per column definition** — For any valid ColumnDef array, verify exactly one header cell per column, and sortable columns have sort icons
    - **Validates: Requirements 3.1**
    - **Property 3: FormBuilder renders all configured fields** — For any valid FieldConfig array, verify one labeled input per field and exactly one submit button
    - **Validates: Requirements 3.5**

- [x] 4. State management with React Context
  - [x] 4.1 Implement AppStateProvider and reducer
    - Create `src/state/AppStateContext.tsx` with React Context provider
    - Implement reducer with actions: `SWITCH_WORKBOOK`, `SWITCH_TAB`, `SET_PERIOD`, `UPDATE_BLOCKER_ALLOCATION`, `SUBMIT_BLOCKER`, `APPROVE_BLOCKER`, `REJECT_BLOCKER`, `CRYSTALLIZE_BLOCKER`, `REOPEN_BLOCKER`
    - Add deal actions: `UPDATE_DEAL_ALLOCATION`, `SUBMIT_DEAL`, `APPROVE_DEAL`, `REJECT_DEAL`, `CRYSTALLIZE_DEAL`, `REOPEN_DEAL`
    - Add investor actions: `UPDATE_INVESTOR_ALLOCATION`, `SUBMIT_INVESTOR`, `APPROVE_INVESTOR`, `REJECT_INVESTOR`, `CRYSTALLIZE_INVESTOR`, `REOPEN_INVESTOR`
    - Add SPV actions: `SUBMIT_SPV_REQUEST`, `APPROVE_SPV_REQUEST`, `REJECT_SPV_REQUEST`
    - Initialize state from sample data files
    - Enforce crystallization lock: mutations on crystallized entities are no-ops
    - Append audit trail entries atomically with every state change
    - _Requirements: 1.2, 1.4, 1.7, 7.8, 7.10, 7.13, 7.14, 7.15, 7.16, 8.12, 8.16, 8.18, 8.19, 9.13, 9.16, 9.18, 9.19_

  - [x] 4.2 Implement navigation state logic
    - Handle `SWITCH_WORKBOOK` to set activeWorkbookId and reset activeTab to first tab of target workbook
    - Handle `SWITCH_TAB` to update activeTabByWorkbook for current workbook
    - Derive `blockersCrystallizedCount` and `allDealsCrystallized` from entity arrays
    - _Requirements: 1.2, 1.4, 1.7, 10.1_

  - [x] 4.3 Write property tests for state management (Properties 1, 7, 12, 13)
    - **Property 1: Navigation always resets to first tab** — For any workbook switch sequence, returning to a workbook always shows tab index 0
    - **Validates: Requirements 1.7**
    - **Property 7: Crystallization lock invariant** — For any crystallized entity, modification attempts leave data unchanged
    - **Validates: Requirements 7.15, 8.18, 9.18**
    - **Property 12: Deal allocation gated by blocker crystallization** — For any state with blockersCrystallizedCount < 42, deal controls are disabled
    - **Validates: Requirements 10.2**
    - **Property 13: Investor allocation gated by deal crystallization** — For any state with deals not all crystallized, investor controls are disabled
    - **Validates: Requirements 10.3**

- [x] 5. Checkpoint - Ensure shared components render and state management works
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Application shell and navigation
  - [x] 6.1 Implement AppLayout, NavSidebar, and HeaderBar
    - Create `src/components/layout/AppLayout.tsx` wrapping NavSidebar, HeaderBar, and WorkbookContainer
    - Create `src/components/layout/NavSidebar.tsx` listing 4 workbooks with active highlight (gold accent)
    - Display "CITCO" text branding at top of sidebar, dark navy background (#1B2A4A), white text
    - Create `src/components/layout/HeaderBar.tsx` with "CITCO" branding, "Blackstone" client identifier, and WorkflowIndicator
    - _Requirements: 1.1, 1.5, 2.1, 2.2, 2.3, 2.4, 2.6_

  - [x] 6.2 Implement WorkbookContainer with tab bar navigation
    - Create `src/components/layout/WorkbookContainer.tsx`
    - Render active workbook content with tab bar at bottom showing all tabs for active workbook
    - Active tab distinguished by top border or contrasting background using accent color
    - Wire to AppStateProvider for workbook/tab switching
    - On initial load, display first workbook (New SPV Setup) with first tab (Add New SPV Form) selected
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 1.6, 3.6_

  - [x] 6.3 Create root page integrating AppLayout with AppStateProvider
    - Create/update `src/app/page.tsx` to render AppLayout wrapped in AppStateProvider
    - Define workbook configurations with all tabs mapped to their components
    - Verify navigation works end-to-end: sidebar click → workbook switch → tab bar click → tab switch
    - _Requirements: 1.1, 1.6, 12.1_

- [x] 7. New SPV Setup Workbook
  - [x] 7.1 Implement Add New SPV Form tab
    - Create `src/components/workbooks/spv-setup/AddNewSPVForm.tsx`
    - Use FormBuilder with fields: SPV Name (text, max 100, required), SPV Type (dropdown, required), Jurisdiction (dropdown, required), Formation Date (datepicker, required), Managing Entity (text, max 100), Fund Association (dropdown, required, pre-populated with 3 Blackstone funds), Purpose Description (textarea, max 500)
    - Submit button labeled "Submit for Approval"
    - On valid submit: dispatch `SUBMIT_SPV_REQUEST`, show inline confirmation banner
    - On invalid submit: highlight empty required fields with validation messages
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

  - [x] 7.2 Implement Approve New SPV Setup Request tab
    - Create `src/components/workbooks/spv-setup/ApproveSPVRequest.tsx`
    - Render DataTable with pending requests: Request ID, SPV Name, SPV Type, Jurisdiction, Requested By, Request Date, Status
    - Populate with 3+ sample "Pending Approval" requests
    - On row click: open DetailPanel with full request fields + Approve/Reject buttons
    - Approve: update status to "Approved", close panel
    - Reject: show comment field for reason, confirm updates to "Rejected", close panel
    - Visually distinguish Approved/Rejected rows from Pending
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

  - [x] 7.3 Implement View Existing SPV Details tab
    - Create `src/components/workbooks/spv-setup/ViewSPVDetails.tsx`
    - Render ControlBar with text search/dropdown filter for Fund or Jurisdiction
    - Render DataTable with 5+ SPVs: SPV ID, SPV Name, SPV Type, Jurisdiction, Formation Date, Status, Associated Fund
    - On filter: update table to show only matching rows
    - On row select: open DetailPanel with all SPV fields + investor list (DataTable with 3+ investors per SPV) + allocation history summary (DataTable)
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

- [x] 8. Blocker Allocation Workbook
  - [x] 8.1 Implement Report Ingestion tab for Blocker Allocation
    - Create `src/components/workbooks/blocker/ReportIngestion.tsx`
    - Render Controls for running Trial Balance, Active P&L, and Investor Capital reports
    - Each "Run Report" button displays simulated DataTable with 5+ sample rows and appropriate columns
    - Render Client Static Data section with simulated file upload control and preview DataTable
    - _Requirements: 7.2, 7.3, 7.4_

  - [x] 8.2 Implement Blocker Allocation Preparer View tab
    - Create `src/components/workbooks/blocker/BlockerPreparerView.tsx`
    - Render ControlBar with Allocation Period dropdown and filter by SPV/Fund/Status
    - Render DataTable listing 42 blockers: Blocker Name, Blocker Type, Underlying SPV, SLA Deadline, Allocation Status, Allocated Amount
    - Apply SLA row highlighting: amber for at-risk (≤3 business days), red for overdue
    - On row select: display InputTable for editing investor allocation percentages
    - Recalculate allocated amounts within 500ms of input change
    - Validate total ≤ 100%, show warning if exceeded, prevent submission
    - "Submit for Approval" button changes status from Draft to Submitted
    - Render SLA dashboard summary: total 42, on-track, at-risk, overdue counts
    - _Requirements: 7.5, 7.6, 7.7, 7.8, 7.9, 7.10, 7.18, 10.4, 10.5, 10.6_

  - [x] 8.3 Implement Blocker Allocation Approver View tab
    - Create `src/components/workbooks/blocker/BlockerApproverView.tsx`
    - Render DataTable filtered to "Submitted" status allocations
    - On row select: display read-only allocation details with Approve and Return to Preparer buttons
    - Approve: update to "Approved", apply crystallization (locks allocation)
    - Return to Preparer: require comment (max 500 chars), update to "Draft" with feedback
    - Crystallized allocations: read-only indicator, "Re-open" button to revert to Draft
    - _Requirements: 7.11, 7.12, 7.13, 7.14, 7.15, 7.16_

  - [x] 8.4 Implement Blocker Allocation Audit Trail tab
    - Create `src/components/workbooks/blocker/BlockerAuditTrail.tsx`
    - Render DataTable with columns: Timestamp, User, Blocker Name, Field Changed, Old Value, New Value, Action Type
    - Pull data from `blockerAuditTrail` state
    - _Requirements: 7.17_

- [x] 9. Deal Allocation Workbook
  - [x] 9.1 Implement Report Ingestion tab for Deal Allocation
    - Create `src/components/workbooks/deal/ReportIngestion.tsx`
    - Same structure as blocker report ingestion: Trial Balance, Active P&L, Investor Capital reports + Client Static Data upload
    - _Requirements: 8.2, 8.3, 8.4_

  - [x] 9.2 Implement Deal Allocation Preparer View tab
    - Create `src/components/workbooks/deal/DealPreparerView.tsx`
    - Render ControlBar with Allocation Period and Fund dropdowns
    - Render DataTable with 4+ deals: Deal ID, Deal Name, Asset Class, Total Deal Size, Close Date, Allocation Status, Allocation Percentage Total
    - On row select: show allocation breakdown (Entity Name, Entity Type, Allocation Percentage, Allocated Amount)
    - For Draft deals: show InputTable to adjust entity allocation percentages
    - Recalculate: allocatedAmount = percentage × totalDealSize / 100, display in USD
    - Validation: if percentages don't sum to 100.00%, show inline warning
    - Submit for Approval button (disabled for non-Draft)
    - Display persistent notice about dependency on 42 blocker crystallizations
    - Implement gating: disabled/dimmed state when blockers not all crystallized
    - _Requirements: 8.5, 8.6, 8.7, 8.8, 8.9, 8.10, 8.11, 8.12, 8.13, 8.21, 10.2_

  - [x] 9.3 Implement Deal Allocation Approver View tab
    - Create `src/components/workbooks/deal/DealApproverView.tsx`
    - Render DataTable filtered to "Submitted" deal allocations
    - On row select: read-only view with Approve and Return to Preparer buttons
    - Approve: update to "Approved", crystallize, lock allocation
    - Return to Preparer: require comment, revert to Draft
    - Crystallized: read-only indicator, "Re-open" button (approver only)
    - _Requirements: 8.14, 8.15, 8.16, 8.17, 8.18, 8.19_

  - [x] 9.4 Implement Deal Allocation Audit Trail tab
    - Create `src/components/workbooks/deal/DealAuditTrail.tsx`
    - Render DataTable with columns: Timestamp, User, Deal Name, Field Changed, Old Value, New Value, Action Type
    - _Requirements: 8.20_

- [x] 10. Investor Allocation Workbook
  - [x] 10.1 Implement Report Ingestion tab for Investor Allocation
    - Create `src/components/workbooks/investor/ReportIngestion.tsx`
    - Same structure: Trial Balance, Active P&L, Investor Capital reports + Client Static Data upload
    - _Requirements: 9.2, 9.3, 9.4_

  - [x] 10.2 Implement Investor Allocation Preparer View tab
    - Create `src/components/workbooks/investor/InvestorPreparerView.tsx`
    - Render ControlBar with 4 dropdowns: Allocation Period, Fund, SPV, Investor Type
    - Render summary section: Total Fund Size, Total Called Capital, Total Uncalled Capital, Number of Investors (USD formatted)
    - Render DataTable with 6+ investors: Investor ID, Investor Name, Investor Type, Total Commitment, Called Capital, Remaining Commitment, Ownership Percentage, Allocation Status
    - On row select: show DetailPanel with allocation breakdown (SPV Name, Deal Name, Allocation Percentage, Allocated Amount, Status)
    - InputTable for adjusting allocation percentages (0.00–100.00)
    - Recalculate called capital and remaining commitment within 1 second of change
    - Validation: if investor allocation exceeds 100% for SPV/deal, show warning
    - Submit for Approval button (Draft → Submitted)
    - Display notice about dependency on deal crystallizations
    - Implement gating: disabled/dimmed state when deals not all crystallized
    - _Requirements: 9.5, 9.6, 9.7, 9.8, 9.9, 9.10, 9.11, 9.12, 9.13, 9.21, 10.3_

  - [x] 10.3 Implement Investor Allocation Approver View tab
    - Create `src/components/workbooks/investor/InvestorApproverView.tsx`
    - Render DataTable filtered to "Submitted" investor allocations
    - On row select: read-only view with Approve and Return to Preparer buttons
    - Approve: update to "Approved", crystallize, lock
    - Return to Preparer: text input for feedback (max 500 chars), revert to Draft
    - Crystallized: read-only indicator, "Re-open" button (approver only)
    - _Requirements: 9.14, 9.15, 9.16, 9.17, 9.18, 9.19_

  - [x] 10.4 Implement Investor Allocation Audit Trail tab
    - Create `src/components/workbooks/investor/InvestorAuditTrail.tsx`
    - Render DataTable with columns: Timestamp, User, Investor Name, Field Changed, Old Value, New Value, Action Type
    - _Requirements: 9.20_

- [x] 11. Checkpoint - Ensure all workbooks render and interactions work
  - Ensure all tests pass, ask the user if questions arise.

- [x] 12. Sample data validation and cross-workbook consistency
  - [x] 12.1 Validate sample data realism and referential integrity
    - Verify all 42 blocker entities have SLA deadlines set to future dates relative to current period
    - Verify fund names used across workbooks are consistent (Real Estate Partners X, Capital Partners VIII, Credit Partners III)
    - Verify investor names, SPV names, and deal names are consistent across all references
    - Verify financial amounts are within specified ranges (funds $500M–$30B, commitments $10M–$2B, deals $50M–$5B)
    - Verify all jurisdictions are limited to: Cayman Islands, Delaware, Luxembourg, British Virgin Islands
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.7_

  - [x] 12.2 Write property tests for data validation (Properties 17, 18, 19, 20)
    - **Property 17: SPV naming convention compliance** — For any SPV in sample data, name matches allowed patterns
    - **Validates: Requirements 11.2**
    - **Property 18: Financial amounts within valid ranges** — For any amount in sample data, verify it falls within specified bounds
    - **Validates: Requirements 11.4**
    - **Property 19: Jurisdictions limited to allowed set** — For any entity, jurisdiction is one of the 4 allowed values
    - **Validates: Requirements 11.5**
    - **Property 20: Referential consistency across workbooks** — For any entity name referenced, it exists in shared data source
    - **Validates: Requirements 11.7**

- [x] 13. Responsive layout and viewport handling
  - [x] 13.1 Implement responsive layout and mobile overlay
    - Add Tailwind responsive breakpoints: full layout at ≥1280px, compact at 1024–1279px, overlay at <1024px
    - At ≥1280px: all elements fully visible without horizontal scroll or text truncation
    - At 1024–1279px: all navigation clickable, minimum 12px font, DataTables horizontally scrollable within containers
    - At <1024px: render full-viewport overlay message recommending desktop viewing, prevent interaction
    - At >1920px: constrain main content to max-width 1920px centered, no horizontal scroll
    - _Requirements: 12.2, 12.3, 12.4, 12.5_

- [x] 14. Final checkpoint - Ensure full application builds and all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The application uses static export — no backend server required
- All state is in-memory via React Context, resets on page reload
- Preparer/Approver views are separate tabs, not role-gated

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["1.3", "1.4"] },
    { "id": 3, "tasks": ["1.5", "1.6", "3.1", "3.2", "3.3", "3.4", "3.5", "3.6"] },
    { "id": 4, "tasks": ["3.7", "4.1"] },
    { "id": 5, "tasks": ["4.2"] },
    { "id": 6, "tasks": ["4.3", "6.1", "6.2"] },
    { "id": 7, "tasks": ["6.3"] },
    { "id": 8, "tasks": ["7.1", "7.2", "7.3", "8.1", "9.1", "10.1"] },
    { "id": 9, "tasks": ["8.2", "8.3", "8.4", "9.2", "9.3", "9.4", "10.2", "10.3", "10.4"] },
    { "id": 10, "tasks": ["12.1", "13.1"] },
    { "id": 11, "tasks": ["12.2"] }
  ]
}
```
