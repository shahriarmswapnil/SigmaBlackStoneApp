# Requirements Document

## Introduction

This document defines the requirements for the Sigma Investor Allocation Mockup — a static web application that demonstrates how manual investor allocation calculations would work within a Sigma Computing-style workbook interface. The mockup is built for CITCO (a global fund administrator) serving their client Blackstone (an alternative investment firm). The application replicates the look and feel of Sigma Computing workbooks with navigable tabs, data tables, input tables, forms, and controls, using realistic sample data from the fund administration domain.

## Glossary

- **Mockup_Application**: The static web application that simulates Sigma Computing workbook interfaces for demonstrating investor allocation workflows
- **Workbook**: A top-level navigational unit in the application containing one or more tabs/pages, modeled after Sigma Computing workbooks
- **Tab**: A navigable page within a workbook, accessible via a tab bar at the bottom of the workbook interface
- **SPV**: Special Purpose Vehicle — a legal entity created for a specific investment purpose, commonly used in alternative investment deal structures
- **Blocker_Entity**: An intermediate corporate entity (often a US C-corporation) placed between foreign or tax-exempt investors and an underlying investment to block certain tax liabilities
- **Deal_Allocation**: The process of distributing an investment deal's capital across multiple investors or entities
- **Investor_Allocation**: The process of calculating and assigning each investor's share of a fund's assets, income, or expenses
- **CITCO**: Citco Group of Companies — a global fund administrator for alternative investments, headquartered in BVI
- **Blackstone**: One of the world's largest alternative investment firms and the client context for this mockup
- **Sigma_Computing**: A cloud-native analytics and BI platform featuring spreadsheet-like workbook interfaces with tabs, data tables, charts, and controls
- **Data_Table**: A read-only tabular element displaying structured data within a workbook tab
- **Input_Table**: An editable tabular element allowing users to enter or modify data within a workbook tab
- **Control**: An interactive UI element (dropdown, date picker, text input, button) used for filtering or triggering actions within a workbook
- **Form**: A structured set of input fields for capturing new data entries within a workbook tab
- **Nav_Sidebar**: The left-side navigation panel listing all available workbooks in the application
- **Aexeo**: An operational accounting system used by CITCO for fund accounting, producing reports such as Trial Balance and Active P&L
- **Axi**: An operational investor services system used by CITCO for investor recordkeeping, producing reports such as the Investor Capital Report
- **Trial_Balance_Report**: A financial report generated from Aexeo listing all account balances (debits and credits) for a fund at a given date
- **Active_PnL_Report**: A profit and loss report generated from Aexeo showing income and expense activity for a fund over a given period
- **Investor_Capital_Report**: A report generated from Axi showing investor capital account balances including commitments, contributions, distributions, and NAV
- **Client_Static_Data**: Pricing information and other reference data provided directly by clients (e.g., Blackstone) that feeds into allocation calculations
- **Report_Ingestion**: The process of importing report data from operational systems or client-provided files into the allocation workbooks
- **Preparer**: A CITCO analyst role responsible for creating and calculating allocation reports within a workbook
- **Approver**: A CITCO supervisor role responsible for reviewing and approving completed allocation reports
- **Crystallization**: The act of locking an approved allocation report for a given month, preventing further edits unless the report is re-opened
- **Allocation_Period**: A monthly reporting period for which allocation calculations are performed
- **Audit_Trail**: A chronological record of all changes made to allocation data, including who made the change, when, and what was modified
- **SLA_Deadline**: The contractual delivery deadline for each SPV/Blocker allocation report, tracked per entity per month

## Requirements

### Requirement 1: Application Shell and Navigation

**User Story:** As a CITCO analyst, I want a navigation structure that lets me switch between workbooks and tabs, so that I can access different allocation workflows efficiently.

#### Acceptance Criteria

1. THE Mockup_Application SHALL display a Nav_Sidebar on the left side listing all four workbooks: New SPV Setup, Blocker Allocation, Deal Allocation, and Investor Allocation
2. WHEN a user clicks a workbook name in the Nav_Sidebar, THE Mockup_Application SHALL hide the previously displayed workbook content and display only the selected workbook's content area with its associated tabs
3. THE Mockup_Application SHALL display a tab bar at the bottom of each workbook's content area showing all tabs belonging to that workbook
4. WHEN a user clicks a tab in the tab bar, THE Mockup_Application SHALL hide the previously displayed tab content and display only the content of the selected tab within the workbook content area
5. THE Mockup_Application SHALL highlight the currently active workbook in the Nav_Sidebar and the currently active tab in the tab bar using the application's accent color to visually distinguish them from inactive items
6. WHEN the Mockup_Application is loaded initially, THE Mockup_Application SHALL display the first workbook (New SPV Setup) with its first tab (Add New SPV Form) selected and visible
7. WHEN a user switches from one workbook to another and then returns to the previously viewed workbook, THE Mockup_Application SHALL display that workbook's first tab rather than preserving previously selected tab state

### Requirement 2: CITCO Branding and Visual Design

**User Story:** As a CITCO stakeholder, I want the mockup to reflect CITCO branding, so that it represents a professional, client-ready demonstration.

#### Acceptance Criteria

1. THE Mockup_Application SHALL use dark navy/midnight blue (#1B2A4A) as the primary background color for the Nav_Sidebar and header areas
2. THE Mockup_Application SHALL use gold/amber (#C9A84C) as the accent color for active states, highlights, and call-to-action elements
3. THE Mockup_Application SHALL use white (#FFFFFF) text on dark backgrounds (Nav_Sidebar and header) and dark gray (#333333 or darker) text on light content areas, maintaining a minimum contrast ratio of 4.5:1 between text and its background
4. THE Mockup_Application SHALL display the text "CITCO" or a CITCO logo image in the header area of the application, visible without scrolling on initial load
5. THE Mockup_Application SHALL use a sans-serif font family (Inter, Roboto, or Open Sans) with a minimum body text size of 14px and a minimum heading text size of 18px
6. THE Mockup_Application SHALL display "Blackstone" as the client context identifier in the header area, positioned adjacent to or below the CITCO branding element

### Requirement 3: Sigma Computing Workbook Interface Simulation

**User Story:** As a viewer of the mockup, I want the interface to resemble Sigma Computing workbooks, so that stakeholders can understand how the solution would look in the actual platform.

#### Acceptance Criteria

1. THE Mockup_Application SHALL render Data_Table elements with a distinct header row (visually separated from data rows via background color or border), column-aligned data rows, and a sort direction icon (arrow up/down) displayed in each sortable column header
2. THE Mockup_Application SHALL render sortable column indicators as static visual icons only; clicking a column header SHALL NOT reorder the data rows
3. THE Mockup_Application SHALL render Input_Table elements with a visible cell border or background color difference from Data_Table cells, a cursor change to a text-editing cursor on hover, and a highlighted border on focus to indicate editability
4. THE Mockup_Application SHALL render Control elements (dropdowns, date pickers, text inputs) in a horizontally arranged toolbar area positioned above the main table or form content within each tab
5. THE Mockup_Application SHALL render Form elements with labeled input fields, section groupings separated by headings or whitespace, and a submit button positioned at the bottom of the form
6. THE Mockup_Application SHALL display tab navigation as a horizontal row of tab labels at the bottom of the workbook content area, with the active tab visually distinguished by a top border or contrasting background color

### Requirement 4: New SPV Setup Workbook — Add New SPV Form Tab

**User Story:** As a CITCO analyst, I want to see a form for creating a new SPV, so that I can understand the data capture workflow for SPV onboarding.

#### Acceptance Criteria

1. WHEN the Add New SPV Form tab is active, THE Mockup_Application SHALL display a Form with the following fields: SPV Name (text input, max 100 characters), SPV Type (dropdown with options: Holding Company, Blocker Entity, Feeder Fund, Co-Investment Vehicle), Jurisdiction (dropdown), Formation Date (date picker), Managing Entity (text input, max 100 characters), Fund Association (dropdown), and Purpose Description (text area, max 500 characters)
2. THE Mockup_Application SHALL display a "Submit for Approval" button at the bottom of the Add New SPV Form
3. THE Mockup_Application SHALL mark SPV Name, SPV Type, Jurisdiction, Formation Date, and Fund Association as required fields with a visual indicator
4. WHEN a user has completed all required fields and clicks "Submit for Approval", THE Mockup_Application SHALL display an inline confirmation banner above the form indicating the request has been submitted successfully
5. IF a user clicks "Submit for Approval" and one or more required fields are empty, THEN THE Mockup_Application SHALL highlight the empty required fields and display a validation message indicating which fields must be completed
6. THE Mockup_Application SHALL pre-populate the Fund Association dropdown with at least three sample Blackstone fund names (e.g., Blackstone Real Estate Partners X, Blackstone Capital Partners VIII, Blackstone Credit Partners III)

### Requirement 5: New SPV Setup Workbook — Approve New SPV Setup Request Tab

**User Story:** As a CITCO supervisor, I want to see pending SPV setup requests in a review queue, so that I can understand the approval workflow.

#### Acceptance Criteria

1. WHEN the Approve New SPV Setup Request tab is active, THE Mockup_Application SHALL display a Data_Table listing pending SPV requests with columns: Request ID, SPV Name, SPV Type, Jurisdiction, Requested By, Request Date, and Status
2. THE Mockup_Application SHALL populate the pending requests table with at least three sample SPV requests in "Pending Approval" status
3. WHEN a user clicks on a row in the pending requests table, THE Mockup_Application SHALL display a detail panel showing the SPV request fields: SPV Name, SPV Type, Jurisdiction, Formation Date, Managing Entity, Fund Association, Purpose Description, Requested By, and Request Date, along with Approve and Reject action buttons
4. WHEN a user clicks the Approve button, THE Mockup_Application SHALL update the selected request's status to "Approved" in the Data_Table and close the detail panel
5. WHEN a user clicks the Reject button, THE Mockup_Application SHALL display a comment field for rejection reason, and upon confirmation SHALL update the selected request's status to "Rejected" in the Data_Table and close the detail panel
6. WHEN a request's status has been updated to "Approved" or "Rejected", THE Mockup_Application SHALL visually distinguish the updated row from rows still in "Pending Approval" status

### Requirement 6: New SPV Setup Workbook — View Existing SPV Details Tab

**User Story:** As a CITCO analyst, I want to browse existing SPVs and their details, so that I can reference established structures during allocation work.

#### Acceptance Criteria

1. WHEN the View Existing SPV Details tab is active, THE Mockup_Application SHALL display a Data_Table listing existing SPVs with columns: SPV ID, SPV Name, SPV Type, Jurisdiction, Formation Date, Status, and Associated Fund
2. THE Mockup_Application SHALL populate the existing SPVs table with at least five sample SPV records with "Active" status associated with Blackstone funds
3. THE Mockup_Application SHALL provide a Control (text search or dropdown filter) above the table to filter SPVs by Fund or Jurisdiction, and WHEN a filter value is selected or entered, THE Mockup_Application SHALL update the Data_Table to display only SPV records matching the filter criteria
4. WHEN a user selects an SPV row, THE Mockup_Application SHALL display a detail panel showing: SPV ID, SPV Name, SPV Type, Jurisdiction, Formation Date, Status, Managing Entity, Fund Association, and Purpose Description
5. THE detail panel SHALL include an investor list displayed as a Data_Table with columns: Investor Name, Investor Type, Commitment Amount, and Ownership Percentage, populated with at least three sample investors per SPV
6. THE detail panel SHALL include an allocation history summary displayed as a Data_Table with columns: Allocation Period, Allocation Type, Total Allocated Amount, and Status

### Requirement 7: Blocker Allocation Workbook

**User Story:** As a CITCO analyst, I want to view and manage blocker entity allocations with preparer and approver workflows, so that I can demonstrate how capital flows through blocker structures are tracked, approved, and crystallized monthly.

#### Acceptance Criteria

1. THE Mockup_Application SHALL display the Blocker Allocation Workbook with tabs for: Report Ingestion, Blocker Allocation (Preparer View), Blocker Allocation (Approver View), and Audit Trail
2. WHEN the Report Ingestion tab is active, THE Mockup_Application SHALL display Controls to simulate running the Trial_Balance_Report and Active_PnL_Report from Aexeo, and the Investor_Capital_Report from Axi
3. WHEN a user clicks a "Run Report" button for any report source, THE Mockup_Application SHALL display a simulated report output in a Data_Table showing at least 5 sample rows with columns appropriate to the report type: account-level debit/credit balances for Trial_Balance_Report, income/expense line items for Active_PnL_Report, and investor capital account balances for Investor_Capital_Report
4. THE Mockup_Application SHALL display a section for uploading Client_Static_Data (pricing and reference data) with a simulated file upload Control and a preview Data_Table of ingested static data
5. WHEN the Blocker Allocation (Preparer View) tab is active, THE Mockup_Application SHALL display a Control (dropdown) to select the Allocation_Period (month/year)
6. THE Mockup_Application SHALL display a Data_Table listing all 42 blocker entities with columns: Blocker Name, Blocker Type, Underlying SPV, SLA_Deadline, Allocation Status (Draft, Submitted, Approved, Crystallized), and Allocated Amount
7. WHEN a user selects a blocker entity, THE Mockup_Application SHALL display an Input_Table allowing the Preparer to enter or adjust allocation percentages (accepting values from 0.00% to 100.00% with up to two decimal places) for each investor within that blocker
8. WHEN a user modifies allocation percentages in the Input_Table, THE Mockup_Application SHALL recalculate and display the updated allocated dollar amounts within 500 milliseconds of the input change
9. IF allocation percentages for a blocker entity exceed 100% total, THEN THE Mockup_Application SHALL display a validation warning message indicating the over-allocation and prevent submission
10. WHEN a user clicks the "Submit for Approval" button while a blocker entity with "Draft" status is selected, THE Mockup_Application SHALL update the selected blocker's Allocation Status to "Submitted"
11. WHEN the Blocker Allocation (Approver View) tab is active, THE Mockup_Application SHALL display a Data_Table listing blocker allocations with "Submitted" status awaiting review
12. WHEN an Approver selects a submitted blocker allocation, THE Mockup_Application SHALL display the allocation details in read-only mode with "Approve" and "Return to Preparer" buttons
13. WHEN the Approver clicks "Approve", THE Mockup_Application SHALL update the blocker allocation status to "Approved" and apply Crystallization, locking the allocation for that Allocation_Period
14. WHEN the Approver clicks "Return to Preparer", THE Mockup_Application SHALL display a required comment field (maximum 500 characters), and upon confirmation SHALL update the status back to "Draft" with the comment stored as feedback
15. WHILE a blocker allocation is in "Crystallized" status, THE Mockup_Application SHALL prevent edits to the allocation data and display a read-only indicator
16. WHILE a blocker allocation is in "Crystallized" status, THE Mockup_Application SHALL display a "Re-open" button that, when clicked, changes the allocation status back to "Draft" and enables editing
17. WHEN the Audit Trail tab is active, THE Mockup_Application SHALL display a Data_Table showing all changes made to blocker allocations with columns: Timestamp, User, Blocker Name, Field Changed, Old Value, New Value, and Action Type
18. THE Mockup_Application SHALL provide a Control (dropdown) to filter the blocker view by specific SPV, Fund, or Allocation Status

### Requirement 8: Deal Allocation Workbook

**User Story:** As a CITCO analyst, I want to view and manage deal-level allocations with preparer and approver workflows, so that I can demonstrate how investment deals are distributed across entities at a fund level after blocker allocations are complete.

#### Acceptance Criteria

1. THE Mockup_Application SHALL display the Deal Allocation Workbook with tabs for: Report Ingestion, Deal Allocation (Preparer View), Deal Allocation (Approver View), and Audit Trail
2. WHEN the Report Ingestion tab is active, THE Mockup_Application SHALL display Controls to simulate running the Trial_Balance_Report and Active_PnL_Report from Aexeo, and the Investor_Capital_Report from Axi
3. WHEN a user clicks a "Run Report" button for any report source, THE Mockup_Application SHALL display a simulated report output in a Data_Table showing sample data appropriate to that report type
4. THE Mockup_Application SHALL display a section for uploading Client_Static_Data (pricing and reference data) with a simulated file upload Control and a preview Data_Table of ingested static data
5. WHEN the Deal Allocation (Preparer View) tab is active, THE Mockup_Application SHALL display a Control (dropdown) to select the Allocation_Period (month/year) and the Fund
6. THE Mockup_Application SHALL display a Data_Table listing deals with columns: Deal ID, Deal Name, Asset Class, Total Deal Size, Close Date, Allocation Status (Draft, Submitted, Approved, Crystallized), and Allocation Percentage Total
7. THE Mockup_Application SHALL populate the deals table with at least four sample deals representing typical Blackstone investments (real estate, private equity, credit)
8. WHEN a user selects a deal row, THE Mockup_Application SHALL display an allocation breakdown Data_Table showing how the deal is distributed across SPVs and entities with columns: Entity Name, Entity Type, Allocation Percentage, and Allocated Amount
9. WHEN a user selects a deal row with "Draft" Allocation Status, THE Mockup_Application SHALL display an Input_Table allowing the Preparer to manually adjust allocation percentages (ranging from 0.00% to 100.00% per entity, with up to two decimal places) for the selected deal
10. WHEN a user modifies allocation percentages in the Input_Table, THE Mockup_Application SHALL recalculate allocated amounts by multiplying each entity's allocation percentage by the Total Deal Size and display the updated Allocated Amount values in USD currency format
11. IF allocation percentages for a deal do not sum to exactly 100.00%, THEN THE Mockup_Application SHALL display an inline validation warning message below the Input_Table indicating the over-allocation or under-allocation amount
12. WHEN a user clicks the "Submit for Approval" button for a deal in "Draft" status, THE Mockup_Application SHALL change the deal allocation status from "Draft" to "Submitted"
13. WHILE a deal allocation is in "Submitted", "Approved", or "Crystallized" status, THE Mockup_Application SHALL disable the "Submit for Approval" button for that deal
14. WHEN the Deal Allocation (Approver View) tab is active, THE Mockup_Application SHALL display a Data_Table listing deal allocations with "Submitted" status awaiting review
15. WHEN an Approver selects a submitted deal allocation, THE Mockup_Application SHALL display the allocation details in read-only mode with "Approve" and "Return to Preparer" buttons
16. WHEN the Approver clicks "Approve", THE Mockup_Application SHALL update the deal allocation status to "Approved" and apply Crystallization, locking the allocation for that Allocation_Period
17. WHEN the Approver clicks "Return to Preparer", THE Mockup_Application SHALL display a required comment field, and upon confirmation SHALL update the status back to "Draft" with the entered feedback visible to the Preparer
18. WHILE a deal allocation is in "Crystallized" status, THE Mockup_Application SHALL prevent edits to the allocation data and display a read-only indicator
19. WHILE a deal allocation is in "Crystallized" status, THE Mockup_Application SHALL display a "Re-open" button visible only to users in the Approver role, allowing them to unlock the allocation for correction
20. WHEN the Audit Trail tab is active, THE Mockup_Application SHALL display a Data_Table showing all changes made to deal allocations with columns: Timestamp, User, Deal Name, Field Changed, Old Value, New Value, and Action Type
21. THE Mockup_Application SHALL display a persistent notice on the Deal Allocation (Preparer View) tab indicating that deal allocation is performed at the fund level after all 42 blocker allocations for the selected Allocation_Period are crystallized

### Requirement 9: Investor Allocation Workbook

**User Story:** As a CITCO analyst, I want to view and manage investor-level allocations with preparer and approver workflows, so that I can demonstrate the final step of calculating each investor's share at the fund level.

#### Acceptance Criteria

1. THE Mockup_Application SHALL display the Investor Allocation Workbook with tabs for: Report Ingestion, Investor Allocation (Preparer View), Investor Allocation (Approver View), and Audit Trail
2. WHEN the Report Ingestion tab is active, THE Mockup_Application SHALL display Controls to simulate running the Trial_Balance_Report and Active_PnL_Report from Aexeo, and the Investor_Capital_Report from Axi
3. WHEN a user clicks a "Run Report" button for any report source, THE Mockup_Application SHALL display a simulated report output in a Data_Table showing sample data appropriate to that report type
4. THE Mockup_Application SHALL display a section for uploading Client_Static_Data (pricing and reference data) with a simulated file upload Control and a preview Data_Table of ingested static data
5. WHEN the Investor Allocation (Preparer View) tab is active, THE Mockup_Application SHALL display four independent Control dropdowns to filter the investor view: Allocation_Period (month/year), Fund, SPV, and Investor Type
6. THE Mockup_Application SHALL display a summary section showing: Total Fund Size, Total Called Capital, Total Uncalled Capital, and Number of Investors, with all monetary values formatted in USD
7. THE Mockup_Application SHALL display a Data_Table listing investors with columns: Investor ID, Investor Name, Investor Type, Total Commitment, Called Capital, Remaining Commitment, Ownership Percentage, and Allocation Status (Draft, Submitted, Approved, Crystallized)
8. THE Mockup_Application SHALL populate the investors table with at least six sample investor records representing typical limited partners in a Blackstone fund
9. WHEN a user selects an investor row, THE Mockup_Application SHALL display a detail panel showing the investor's allocation breakdown with columns: SPV Name, Deal Name, Allocation Percentage, Allocated Amount, and Status
10. THE Mockup_Application SHALL display an Input_Table allowing the Preparer to adjust investor allocation percentages (accepting values between 0.00 and 100.00 inclusive) for a selected SPV or deal
11. WHEN a user modifies investor allocation percentages, THE Mockup_Application SHALL recalculate and display updated called capital and remaining commitment amounts within 1 second of the input change
12. IF investor allocation percentages for a given SPV or deal exceed 100% total across all investors, THEN THE Mockup_Application SHALL display a validation warning message indicating the over-allocation
13. THE Mockup_Application SHALL display a "Submit for Approval" button that changes the selected investor's allocation status from "Draft" to "Submitted"
14. WHEN the Investor Allocation (Approver View) tab is active, THE Mockup_Application SHALL display a Data_Table listing investor allocations with "Submitted" status awaiting review
15. WHEN an Approver selects a submitted investor allocation, THE Mockup_Application SHALL display the allocation details in read-only mode with "Approve" and "Return to Preparer" buttons
16. WHEN the Approver clicks "Approve", THE Mockup_Application SHALL update the investor allocation status to "Approved" and apply Crystallization, locking the allocation for that Allocation_Period
17. WHEN the Approver clicks "Return to Preparer", THE Mockup_Application SHALL update the status back to "Draft" and display a text input field (maximum 500 characters) for the Approver to provide feedback comments
18. WHILE an investor allocation is in "Crystallized" status, THE Mockup_Application SHALL prevent edits to the allocation data and display a read-only indicator
19. THE Mockup_Application SHALL display a "Re-open" button on crystallized allocations visible only to users in the Approver role, allowing them to unlock a previously completed allocation for correction
20. WHEN the Audit Trail tab is active, THE Mockup_Application SHALL display a Data_Table showing all changes made to investor allocations with columns: Timestamp, User, Investor Name, Field Changed, Old Value, New Value, and Action Type
21. THE Mockup_Application SHALL display a notice indicating that investor allocation is performed at the fund level after all deal allocations for the selected Allocation_Period are crystallized

### Requirement 10: Allocation Workflow Sequencing and SLA Tracking

**User Story:** As a CITCO manager, I want to see the sequential dependency between blocker, deal, and investor allocations along with SLA deadlines, so that I can understand the monthly workflow and delivery timelines.

#### Acceptance Criteria

1. THE Mockup_Application SHALL display a workflow status indicator in the header area showing the current monthly allocation progress with three sequential phases: Blocker Allocations (displaying "X/42 crystallized"), Deal Allocations, and Investor Allocations, where each phase displays one of three states — "Not Started", "In Progress", or "Complete" — based on the crystallization status of that phase's allocations for the selected Allocation_Period
2. WHILE fewer than 42 blocker allocations are crystallized for the selected Allocation_Period, THE Mockup_Application SHALL display the Deal Allocation workbook's Preparer View in a non-interactive state with all Controls and Input_Tables visually dimmed and disabled, and a prominent message indicating that all 42 blocker allocations must be crystallized first
3. WHILE fewer than all deal allocations for the selected Allocation_Period are crystallized, THE Mockup_Application SHALL display the Investor Allocation workbook's Preparer View in a non-interactive state with all Controls and Input_Tables visually dimmed and disabled, and a prominent message indicating that all deal allocations must be crystallized first
4. THE Mockup_Application SHALL display SLA_Deadline dates for each of the 42 blocker entities in the Blocker Allocation Data_Table
5. THE Mockup_Application SHALL apply a row background color highlight to blocker entities in the Blocker Allocation Data_Table based on SLA status: amber background for entities whose SLA_Deadline is within 3 business days of the current date, and red background for entities whose SLA_Deadline is past due
6. THE Mockup_Application SHALL display an overall SLA dashboard summary showing: total entities (42), on-track count (SLA_Deadline more than 3 business days away), at-risk count (SLA_Deadline within 3 business days), and overdue count (SLA_Deadline past due) for the current Allocation_Period

### Requirement 11: Sample Data Realism

**User Story:** As a CITCO stakeholder presenting the mockup, I want realistic sample data, so that the demonstration is credible and relatable to the Blackstone account team.

#### Acceptance Criteria

1. THE Mockup_Application SHALL use at least 3 distinct fund names referencing Blackstone fund families (e.g., Blackstone Real Estate Partners, Blackstone Capital Partners, Blackstone Credit) across all workbooks
2. THE Mockup_Application SHALL use SPV naming conventions following the pattern "[Fund Abbreviation] SPV [Number] LLC" or "[Fund] Holdings [Number] Ltd" for all SPV references across workbooks
3. THE Mockup_Application SHALL use investor names representing at least 4 institutional investor types (pension funds, sovereign wealth funds, endowments, insurance companies) with at least 6 distinct investor names total
4. THE Mockup_Application SHALL use financial amounts in USD with fund sizes ranging from $500 million to $30 billion, individual investor commitments ranging from $10 million to $2 billion, and deal sizes ranging from $50 million to $5 billion
5. THE Mockup_Application SHALL use jurisdiction values limited to Cayman Islands, Delaware, Luxembourg, and British Virgin Islands for all SPV and entity records
6. THE Mockup_Application SHALL display all financial amounts formatted with a USD currency symbol, thousands separators, and exactly two decimal places (e.g., $1,250,000.00)
7. THE Mockup_Application SHALL maintain referential consistency across workbooks such that fund names, SPV names, and investor names used in one workbook match those referenced in other workbooks

### Requirement 12: Responsive Layout and Static Deployment

**User Story:** As a developer, I want the mockup to be a static web application with a responsive layout, so that it can be easily shared and viewed on various screen sizes.

#### Acceptance Criteria

1. THE Mockup_Application SHALL be implemented as a static web application using HTML, CSS, and JavaScript (or a framework like React/Next.js that produces static output) requiring no server-side runtime to serve
2. WHILE the viewport width is 1280px or above (up to 1920px), THE Mockup_Application SHALL display all UI elements (Nav_Sidebar, tab bar, Data_Tables, Controls, and Forms) fully visible without horizontal scrolling, with no text truncation or element overlap
3. WHILE the viewport width is between 1024px and 1279px, THE Mockup_Application SHALL keep all Nav_Sidebar links and tab bar tabs clickable and visible, render text at no smaller than 12px font size with no overlapping elements, and allow Data_Tables to scroll horizontally within their container if columns exceed available width
4. IF the viewport width is below 1024px, THEN THE Mockup_Application SHALL display a full-viewport overlay message recommending desktop viewing, preventing interaction with the underlying application content
5. WHILE the viewport width is above 1920px, THE Mockup_Application SHALL constrain the main content area to a maximum width of 1920px centered within the viewport, without introducing horizontal scrolling
