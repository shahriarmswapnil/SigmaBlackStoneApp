# Design Document

## Overview

The Sigma Investor Allocation Mockup is a static React/Next.js web application that simulates Sigma Computing workbook interfaces for CITCO's investor allocation workflows serving Blackstone. The application is a demonstration-only tool — no backend, no database, and no authentication. All data is static/in-memory and all workflows are simulated through client-side state management.

The application consists of 4 workbooks (New SPV Setup, Blocker Allocation, Deal Allocation, Investor Allocation), each containing multiple tabbed views. It implements a sequential workflow (Blockers → Deals → Investors) with preparer/approver role simulation, crystallization locking, allocation percentage calculations, SLA tracking for 42 blocker entities, and audit trail recording — all within a CITCO-branded, Sigma Computing-styled interface.

**Key Design Decisions:**
- **Next.js with static export** (`output: 'export'`): Produces a fully static site with no server runtime needed, while giving us component architecture and routing benefits during development.
- **In-memory state with React Context**: All application state (allocation statuses, form data, audit trails) lives in React Context providers, reset on page reload.
- **Single-page architecture**: All workbooks and tabs render within a single page shell, with state-driven visibility rather than route-based navigation.
- **No role-based access control**: Preparer and Approver views are separate tabs, not separate logins. Any user can access any tab.

## Architecture

```mermaid
graph TD
    subgraph Application Shell
        A[AppLayout] --> B[NavSidebar]
        A --> C[HeaderBar]
        A --> D[WorkbookContainer]
    end

    subgraph State Management
        E[AppStateProvider - React Context]
        E --> F[WorkbookNavState]
        E --> G[AllocationDataState]
        E --> H[AuditTrailState]
        E --> I[WorkflowGatingState]
    end

    subgraph Workbooks
        D --> J[NewSPVSetup]
        D --> K[BlockerAllocation]
        D --> L[DealAllocation]
        D --> M[InvestorAllocation]
    end

    subgraph Shared Components
        N[DataTable]
        O[InputTable]
        P[ControlBar]
        Q[FormBuilder]
        R[DetailPanel]
        S[WorkflowIndicator]
    end

    J --> N
    J --> Q
    K --> N
    K --> O
    K --> P
    L --> N
    L --> O
    L --> P
    M --> N
    M --> O
    M --> P
```

### Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | Next.js 14 (App Router, static export) | Static output, component architecture, TypeScript support |
| UI Library | React 18 | Component model, hooks for state management |
| Styling | Tailwind CSS | Utility-first, easy theming with custom colors |
| Language | TypeScript | Type safety for data models and component props |
| Package Manager | npm | Standard, no extra tooling |
| Testing | Vitest + fast-check | Unit/property testing for logic layer |

### Static Export Configuration

```typescript
// next.config.ts
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
};
```

## Components and Interfaces

### Application Shell Components

**AppLayout** — Root layout wrapping all content.
- Renders `HeaderBar`, `NavSidebar`, and `WorkbookContainer`
- Provides the `AppStateProvider` context

**NavSidebar** — Left navigation panel listing workbooks.
- Props: `workbooks: WorkbookConfig[]`, `activeWorkbookId: string`, `onSelect: (id: string) => void`
- Highlights active workbook with gold accent (#C9A84C)
- CITCO branding at top

**HeaderBar** — Top bar with branding and workflow indicator.
- Displays "CITCO" branding, "Blackstone" client identifier
- Contains `WorkflowIndicator` component showing phase progress

**WorkbookContainer** — Renders active workbook content with tab bar.
- Props: `activeWorkbook: WorkbookConfig`
- Manages active tab state per workbook (resets to first tab on workbook switch per Req 1.7)
- Renders tab bar at bottom of content area

### Shared UI Components

**DataTable** — Read-only tabular display.
- Props: `columns: ColumnDef[]`, `data: Record<string, any>[]`, `onRowClick?: (row) => void`, `rowHighlight?: (row) => 'amber' | 'red' | null`
- Renders header with sort icons (visual only, non-functional)
- Supports row selection highlighting
- Supports conditional row background colors (for SLA tracking)

**InputTable** — Editable tabular display for allocation percentages.
- Props: `columns: ColumnDef[]`, `data: EditableRow[]`, `onChange: (rowId, field, value) => void`, `disabled?: boolean`
- Editable cells with text-cursor on hover, highlight on focus
- Percentage fields constrained to 0.00–100.00
- Triggers onChange callback for recalculation

**ControlBar** — Horizontal toolbar with filters/controls.
- Props: `controls: ControlConfig[]`, `values: Record<string, any>`, `onChange: (field, value) => void`, `disabled?: boolean`
- Renders dropdowns, date pickers, text inputs in a horizontal row

**FormBuilder** — Structured form with labeled fields and validation.
- Props: `fields: FieldConfig[]`, `onSubmit: (values) => void`, `submitLabel: string`
- Validates required fields, shows inline error messages
- Section groupings via headings

**DetailPanel** — Slide-out or inline panel for row details.
- Props: `title: string`, `fields: DetailField[]`, `actions?: ActionButton[]`, `onClose: () => void`
- Renders field labels and values
- Optional action buttons (Approve, Reject, etc.)

**WorkflowIndicator** — Header component showing phase progress.
- Props: `blockersCrystallized: number`, `totalBlockers: number`, `dealsComplete: boolean`, `investorsComplete: boolean`
- Three-phase visual: Blockers (X/42) → Deals → Investors
- Each phase shows "Not Started", "In Progress", or "Complete"

### Workbook-Specific Components

Each workbook is a container component that renders tabs. Tab components compose shared UI components with workbook-specific data and logic.

**BlockerAllocationPreparer** — Preparer view for blocker allocations.
- Renders ControlBar (period, filters), DataTable (42 blockers), InputTable (allocation editing)
- Manages allocation percentage recalculation
- Validates total ≤ 100%
- Submit for approval action

**BlockerAllocationApprover** — Approver view for blocker allocations.
- Filters to "Submitted" status items
- Read-only allocation display
- Approve (→ Crystallized) and Return to Preparer (→ Draft + comment) actions

**DealAllocationPreparer / DealAllocationApprover** — Similar structure for deals.
- Gated: disabled when blockers not all crystallized

**InvestorAllocationPreparer / InvestorAllocationApprover** — Similar structure for investors.
- Gated: disabled when deals not all crystallized

### Component Interface Definitions

```typescript
interface WorkbookConfig {
  id: string;
  name: string;
  tabs: TabConfig[];
}

interface TabConfig {
  id: string;
  label: string;
  component: React.ComponentType;
}

interface ColumnDef {
  key: string;
  label: string;
  sortable?: boolean;
  format?: 'currency' | 'percentage' | 'date' | 'text';
  editable?: boolean;
}

interface ControlConfig {
  type: 'dropdown' | 'datepicker' | 'text';
  field: string;
  label: string;
  options?: { value: string; label: string }[];
  placeholder?: string;
}

interface FieldConfig {
  name: string;
  label: string;
  type: 'text' | 'dropdown' | 'datepicker' | 'textarea';
  required?: boolean;
  maxLength?: number;
  options?: { value: string; label: string }[];
}

interface ActionButton {
  label: string;
  variant: 'primary' | 'danger' | 'secondary';
  onClick: () => void;
  requiresComment?: boolean;
}
```

## Data Models

### Core Domain Types

```typescript
interface SPV {
  id: string;
  name: string;
  type: 'Holding Company' | 'Blocker Entity' | 'Feeder Fund' | 'Co-Investment Vehicle';
  jurisdiction: 'Cayman Islands' | 'Delaware' | 'Luxembourg' | 'British Virgin Islands';
  formationDate: string; // ISO date
  managingEntity: string;
  fundAssociation: string;
  purposeDescription: string;
  status: 'Active' | 'Pending' | 'Inactive';
}

interface BlockerEntity {
  id: string;
  name: string;
  blockerType: string;
  underlyingSPV: string;
  slaDeadline: string; // ISO date
  allocationStatus: AllocationStatus;
  allocatedAmount: number;
  investors: BlockerInvestorAllocation[];
}

interface BlockerInvestorAllocation {
  investorId: string;
  investorName: string;
  allocationPercentage: number; // 0.00–100.00
  allocatedAmount: number;
}

interface Deal {
  id: string;
  name: string;
  assetClass: 'Real Estate' | 'Private Equity' | 'Credit';
  totalDealSize: number;
  closeDate: string;
  allocationStatus: AllocationStatus;
  allocationPercentageTotal: number;
  entities: DealEntityAllocation[];
}

interface DealEntityAllocation {
  entityId: string;
  entityName: string;
  entityType: string;
  allocationPercentage: number;
  allocatedAmount: number;
}

interface Investor {
  id: string;
  name: string;
  type: 'Pension Fund' | 'Sovereign Wealth Fund' | 'Endowment' | 'Insurance Company' | 'Family Office' | 'Fund of Funds';
  totalCommitment: number;
  calledCapital: number;
  remainingCommitment: number;
  ownershipPercentage: number;
  allocationStatus: AllocationStatus;
  allocations: InvestorAllocationDetail[];
}

interface InvestorAllocationDetail {
  spvName: string;
  dealName: string;
  allocationPercentage: number;
  allocatedAmount: number;
  status: AllocationStatus;
}

type AllocationStatus = 'Draft' | 'Submitted' | 'Approved' | 'Crystallized';

interface AuditEntry {
  id: string;
  timestamp: string;
  user: string;
  entityName: string;
  fieldChanged: string;
  oldValue: string;
  newValue: string;
  actionType: 'Create' | 'Update' | 'Submit' | 'Approve' | 'Reject' | 'Crystallize' | 'Reopen';
}

interface SPVRequest {
  id: string;
  spvName: string;
  spvType: SPV['type'];
  jurisdiction: SPV['jurisdiction'];
  formationDate: string;
  managingEntity: string;
  fundAssociation: string;
  purposeDescription: string;
  requestedBy: string;
  requestDate: string;
  status: 'Pending Approval' | 'Approved' | 'Rejected';
  rejectionReason?: string;
}
```

### State Shape

```typescript
interface AppState {
  // Navigation
  activeWorkbookId: string;
  activeTabByWorkbook: Record<string, string>;

  // Allocation period
  selectedPeriod: string; // "YYYY-MM"

  // Blocker allocations
  blockerEntities: BlockerEntity[];
  blockerAuditTrail: AuditEntry[];

  // Deal allocations
  deals: Deal[];
  dealAuditTrail: AuditEntry[];

  // Investor allocations
  investors: Investor[];
  investorAuditTrail: AuditEntry[];

  // SPV management
  spvs: SPV[];
  spvRequests: SPVRequest[];

  // Workflow gating
  blockersCrystallizedCount: number;
  allDealsCrystallized: boolean;
}
```

### Allocation Calculation Logic

The core calculation logic is a pure function used across all three allocation workbooks:

```typescript
function recalculateAllocations(
  totalAmount: number,
  allocations: { id: string; percentage: number }[]
): { id: string; percentage: number; amount: number }[] {
  return allocations.map(a => ({
    ...a,
    amount: roundToTwoDecimals(totalAmount * (a.percentage / 100)),
  }));
}

function validateAllocationTotal(
  allocations: { percentage: number }[]
): { valid: boolean; total: number; message?: string } {
  const total = allocations.reduce((sum, a) => sum + a.percentage, 0);
  const roundedTotal = roundToTwoDecimals(total);
  if (roundedTotal > 100) {
    return { valid: false, total: roundedTotal, message: `Over-allocated by ${roundedTotal - 100}%` };
  }
  if (roundedTotal < 100) {
    return { valid: false, total: roundedTotal, message: `Under-allocated by ${100 - roundedTotal}%` };
  }
  return { valid: true, total: roundedTotal };
}

function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}
```

### SLA Calculation Logic

```typescript
type SLAStatus = 'on-track' | 'at-risk' | 'overdue';

function calculateSLAStatus(slaDeadline: string, currentDate: string): SLAStatus {
  const deadline = new Date(slaDeadline);
  const current = new Date(currentDate);
  const businessDaysRemaining = getBusinessDaysBetween(current, deadline);

  if (businessDaysRemaining < 0) return 'overdue';
  if (businessDaysRemaining <= 3) return 'at-risk';
  return 'on-track';
}

function getBusinessDaysBetween(start: Date, end: Date): number {
  let count = 0;
  const current = new Date(start);
  const direction = end >= start ? 1 : -1;

  while (current < end) {
    current.setDate(current.getDate() + 1);
    const day = current.getDay();
    if (day !== 0 && day !== 6) count++;
  }
  if (end < start) return -count;
  return count;
}
```

### Currency Formatting

```typescript
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
```

### Sample Data Strategy

All sample data is defined in a `data/` directory as TypeScript constant arrays. Data is consistent across workbooks:
- **3 Blackstone funds**: Blackstone Real Estate Partners X, Blackstone Capital Partners VIII, Blackstone Credit Partners III
- **42 blocker entities**: Named using "[Fund Abbrev] Blocker [N] LLC" pattern across all 3 funds (14 per fund)
- **4+ deals**: Real estate, private equity, and credit deals sized $50M–$5B
- **6+ investors**: CalPERS (pension), GIC Singapore (sovereign wealth), Harvard Endowment (endowment), MetLife Insurance (insurance), Rockefeller Family Office (family office), Ontario Teachers' (pension)
- **5+ SPVs**: Named "[Fund] SPV [N] LLC" or "[Fund] Holdings [N] Ltd"
- **Jurisdictions**: Cayman Islands, Delaware, Luxembourg, British Virgin Islands
- **Financial amounts**: Fund sizes $500M–$30B, commitments $10M–$2B, deals $50M–$5B


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Navigation always resets to first tab

*For any* sequence of workbook navigations, when a user switches away from a workbook and then returns to it, the active tab should always be the first tab of that workbook (index 0), regardless of which tab was previously active.

**Validates: Requirements 1.7**

### Property 2: DataTable renders one header cell per column definition

*For any* valid array of column definitions, rendering a DataTable should produce exactly one header cell per column, and each column marked as sortable should contain a sort direction icon element.

**Validates: Requirements 3.1**

### Property 3: FormBuilder renders all configured fields

*For any* valid array of field configurations, rendering a FormBuilder should produce one labeled input element per field configuration and exactly one submit button.

**Validates: Requirements 3.5**

### Property 4: Allocation recalculation correctness

*For any* total amount (non-negative number) and any array of allocation percentages (each between 0.00 and 100.00 inclusive), the recalculated allocated amount for each entry should equal `roundToTwoDecimals(totalAmount × percentage / 100)`.

**Validates: Requirements 7.8, 8.10, 9.11**

### Property 5: Allocation total validation

*For any* array of allocation percentages, if their sum (rounded to two decimals) does not equal exactly 100.00, then `validateAllocationTotal` should return `{ valid: false }` with a message indicating the over-allocation or under-allocation amount. If the sum equals exactly 100.00, it should return `{ valid: true }`.

**Validates: Requirements 7.9, 8.11, 9.12**

### Property 6: Approver view status filtering

*For any* array of allocation entities with mixed statuses (Draft, Submitted, Approved, Crystallized), filtering for the approver view should return exactly those entities whose status is "Submitted" — no more, no fewer.

**Validates: Requirements 7.11, 8.14, 9.14**

### Property 7: Crystallization lock invariant

*For any* allocation entity in "Crystallized" status, attempting to modify any allocation field (percentage or amount) should have no effect — the entity's data should remain identical before and after the modification attempt.

**Validates: Requirements 7.15, 8.18, 9.18**

### Property 8: Data table filter correctness

*For any* filter value applied to a data table (by fund, jurisdiction, SPV, or allocation status), every row in the filtered result should match the filter criterion, and no rows matching the criterion should be excluded.

**Validates: Requirements 6.3, 7.18**

### Property 9: Submit action only available for Draft status

*For any* allocation entity whose status is not "Draft" (i.e., "Submitted", "Approved", or "Crystallized"), the submit action should be disabled or rejected.

**Validates: Requirements 8.13**

### Property 10: Investor summary totals are correct aggregations

*For any* set of investor records, the summary section's Total Fund Size should equal the sum of all investor totalCommitment values, Total Called Capital should equal the sum of all calledCapital values, Total Uncalled Capital should equal the sum of all remainingCommitment values, and Number of Investors should equal the count of records.

**Validates: Requirements 9.6**

### Property 11: Workflow phase state determination

*For any* blocker crystallization count (0–42), deal crystallization boolean, and investor crystallization boolean, the workflow phase states should be: Blockers = "Complete" iff count = 42, "In Progress" iff 0 < count < 42, "Not Started" iff count = 0; Deals = "Complete" iff all deals crystallized, "Not Started" iff blockers not complete, "In Progress" otherwise; Investors follows same pattern gated by deals.

**Validates: Requirements 10.1**

### Property 12: Deal allocation gated by blocker crystallization

*For any* application state where the blocker crystallization count is less than 42, all interactive controls (dropdowns, input tables, submit buttons) in the Deal Allocation Preparer View should be in a disabled state.

**Validates: Requirements 10.2**

### Property 13: Investor allocation gated by deal crystallization

*For any* application state where not all deal allocations are crystallized, all interactive controls in the Investor Allocation Preparer View should be in a disabled state.

**Validates: Requirements 10.3**

### Property 14: SLA status calculation

*For any* pair of dates (current date, SLA deadline), `calculateSLAStatus` should return "overdue" if the deadline is before the current date, "at-risk" if the deadline is within 3 business days (excluding weekends) of the current date, and "on-track" otherwise.

**Validates: Requirements 10.5**

### Property 15: SLA dashboard counts partition

*For any* assignment of SLA statuses across the 42 blocker entities, the sum of on-track count + at-risk count + overdue count should always equal 42.

**Validates: Requirements 10.6**

### Property 16: Currency formatting correctness

*For any* non-negative number, `formatCurrency` should produce a string that starts with "$", uses comma separators for thousands, and ends with exactly two decimal digits.

**Validates: Requirements 11.6**

### Property 17: SPV naming convention compliance

*For any* SPV record in the sample data, the SPV name should match one of the patterns: `[Fund Abbreviation] SPV [Number] LLC` or `[Fund] Holdings [Number] Ltd` or `[Fund Abbreviation] Blocker [Number] LLC`.

**Validates: Requirements 11.2**

### Property 18: Financial amounts within valid ranges

*For any* financial amount in the sample data, fund sizes should be between $500,000,000 and $30,000,000,000; individual investor commitments between $10,000,000 and $2,000,000,000; and deal sizes between $50,000,000 and $5,000,000,000.

**Validates: Requirements 11.4**

### Property 19: Jurisdictions limited to allowed set

*For any* SPV or entity record in the application data, the jurisdiction field value must be one of: "Cayman Islands", "Delaware", "Luxembourg", or "British Virgin Islands".

**Validates: Requirements 11.5**

### Property 20: Referential consistency across workbooks

*For any* entity name (fund, SPV, investor) referenced in any workbook view, that entity must exist in the shared sample data source — no orphan references.

**Validates: Requirements 11.7**

## Error Handling

### Form Validation Errors

| Scenario | Behavior |
|----------|----------|
| Required field empty on submit | Highlight field border in red, show inline message below field |
| Allocation percentage out of range (< 0 or > 100) | Clamp to valid range on blur, show transient warning |
| Allocation total > 100% | Show persistent warning below input table, disable submit button |
| Allocation total < 100% (Deal workbook) | Show warning but allow saving as draft (block submit) |
| Rejection without comment | Disable confirm button until comment field is non-empty |

### State Transition Errors

| Scenario | Behavior |
|----------|----------|
| Submit on non-Draft item | Button disabled; no state change |
| Edit crystallized allocation | Input fields rendered as read-only; change handlers are no-ops |
| Access gated workbook (blockers incomplete) | Controls visually dimmed, inputs disabled, explanatory message displayed |

### Data Integrity

- All state mutations go through reducer functions that validate preconditions
- Audit trail entries are appended atomically with every state change
- No partial state updates — either the full mutation succeeds or state is unchanged

### Edge Cases

- **Empty allocation list**: Show empty state message "No allocations for this period"
- **All 42 blockers already crystallized on load**: Deal allocation enabled immediately
- **Re-open after crystallization**: Audit trail records the re-open event, status reverts to Draft
- **Viewport below 1024px**: Full overlay prevents any interaction, no state changes possible

## Testing Strategy

### Unit Tests (Vitest)

Unit tests cover specific examples, edge cases, and component rendering:

- **Component rendering**: Verify each component renders correct elements given props
- **Form validation**: Test specific field validation rules (empty, max length, required)
- **State transitions**: Test specific status change sequences (Draft → Submitted → Approved → Crystallized)
- **Edge cases**: Empty data arrays, boundary percentage values (0.00, 100.00), single entity scenarios
- **Navigation**: Initial state, workbook switching, tab switching

### Property-Based Tests (Vitest + fast-check)

Property tests validate universal correctness properties across randomized inputs:

- **Library**: `fast-check` for TypeScript property-based testing
- **Configuration**: Minimum 100 iterations per property
- **Tag format**: `Feature: sigma-investor-allocation-mockup, Property N: [property text]`
- **Scope**: Pure logic functions (calculations, validation, filtering, formatting, SLA computation)

Properties 1–20 from the Correctness Properties section will each be implemented as a single property-based test. The key testable functions are:

1. `recalculateAllocations` — Property 4
2. `validateAllocationTotal` — Property 5
3. `filterByStatus` — Property 6
4. `filterByField` — Property 8
5. `calculateSLAStatus` / `getBusinessDaysBetween` — Property 14
6. `formatCurrency` — Property 16
7. `determineWorkflowPhase` — Property 11
8. `computeSummaryTotals` — Property 10

### Integration Tests

- **Workflow sequencing**: Verify gating logic by simulating full blocker → deal → investor flow
- **Audit trail accumulation**: Perform multiple actions, verify audit entries are complete and ordered
- **Cross-workbook consistency**: Verify shared data appears consistently across views

### Visual/Layout Tests

- **Viewport breakpoints**: Test at 1024px, 1280px, 1920px, and <1024px
- **CITCO branding**: Verify color values and typography
- **Sigma styling**: Verify data table, input table, and control bar visual patterns

### Test Pyramid

```
        /  E2E (manual)  \         — Demo walkthroughs
       / Integration (few) \       — Workflow sequences
      / Property Tests (20)  \     — Universal correctness
     / Unit Tests (many)       \   — Specific examples & edge cases
```
