# DockMaster Operational Intelligence Prototype

A React-based case study prototype simulating how "Operational Intelligence" would feel integrated into DockMaster marina management software.

## Overview

This prototype demonstrates an AI-powered workflow intelligence feature that:
- Detects workflow gaps using deterministic rules
- Surfaces actionable alerts in context
- Provides specific guidance on what to fix and why it matters
- Integrates seamlessly into existing DockMaster-like workflows

**Key Feature:** Issues appear contextually as users navigate work orders, estimates, and reports - not as a separate analytics dashboard.

## Technology Stack

- **React 18** with TypeScript
- **Vite** for build tooling
- **React Router** for multi-page navigation
- **TailwindCSS** for styling
- **Lucide React** for icons
- **Client-side detection engine** (no backend required)

## Installation & Running

```bash
# Navigate to project directory
cd dockmaster-ui

# Install dependencies
npm install

# Start development server
npm run dev

# App opens at http://localhost:5173
```

## Features

### Pages

1. **Dashboard** (`/`)
   - KPI cards: Open WOs, Unbilled $, Billing Blockers, Approved Estimates w/o WO
   - Operational Intelligence alerts table
   - Quick links to sample work orders

2. **Work Orders List** (`/work-orders`)
   - Table with WO ID, Customer, Boat, Status, Unbilled Amount, Alerts count
   - Click any row to view work order details

3. **Work Order Detail** (`/work-orders/:woId`)
   - Overview, Operations, and Billing tabs
   - Alert banners for high-severity issues
   - Right-side **Operational Intelligence Panel** with:
     - Issue cards (severity badges, what/why/next steps)
     - Expandable evidence (rule detection data)
     - "Open in DockMaster" button (mocked)

4. **Estimates List** (`/estimates`)
   - Table showing all estimates
   - Warning badges for approved estimates without work orders
   - "Create WO" demo button

5. **Daily Report** (`/reports/daily`)
   - Revenue at Risk section
   - Billing Blockers
   - Completed Work Not Billed
   - Progress Billing Follow-ups
   - Each row links to relevant WO/Estimate

### Operational Intelligence Panel

The right-side panel on Work Order Detail pages shows:
- **Summary**: Issue count and severity breakdown
- **Issue Cards**:
  - Severity badge (HIGH/MEDIUM/LOW)
  - Clear "what" and "why it matters" text
  - Expandable next steps
  - DockMaster menu path
  - "Open in DockMaster" button (logs to activity)
  - "Show Evidence" toggle (reveals detection rule data)

### Detection Engine

Client-side TypeScript rules detect:

**S1: Approved Estimate Without Work Order**
- Rule: Estimate status = approved, no WO with source_estimate_id
- Severity: HIGH
- Path: Service Management > Maintenance Functions > Work Orders

**S2: Completed Work Order Not Billed**
- Rule: WO status = complete, unbilled charges exist, no invoices
- Severity: HIGH
- Path: Service Management > Billing/Closing > Bill Work Order Charges

**S3: Progress Billing Remaining Unbilled Charges**
- Rule: WO has invoices, but unbilled charges remain
- Severity: MEDIUM
- Path: Service Management > Billing/Closing > Bill Work Order Charges

**S4: Billing Blocked by Missing Required Fields**
- Rule: Missing GL account OR missing charge end_date
- Severity: HIGH
- Path: Service Management > Maintenance Functions > Work Orders

**S5: Cannot Close Work Order - Unbilled Operations**
- Rule: WO status = complete, operations have unbilled charges
- Severity: HIGH
- Path: Service Management > Billing/Closing > Open/Close Work Order Operations

## Preloaded Scenarios

The app includes 5 synthetic scenarios (no file uploads required):

1. `EST-2024-001`: Approved $4,250 estimate with no work order
2. `WO-2024-042`: Completed WO with $1,275 unbilled
3. `WO-2024-078`: Progress billing with $850 remaining
4. `WO-2024-055`: Billing blocked ($3,140) due to missing data
5. `WO-2024-103`: Cannot close WO with $920 unbilled

## Demo Mode

The app opens with:
- Synthetic data preloaded
- Default work order selected (`WO-2024-042`)
- Issues already detected and displayed
- Activity log tracking user actions

## Project Structure

```
src/
├── components/
│   ├── Layout.tsx              # Main layout with sidebar + header
│   ├── Sidebar.tsx             # Left navigation
│   ├── Header.tsx              # Top header (marina, date, user)
│   ├── Badge.tsx               # Severity/status badges
│   └── OpsIntelPanel.tsx       # Right-side intelligence panel
├── pages/
│   ├── Dashboard.tsx           # KPI cards + alerts table
│   ├── WorkOrdersList.tsx      # WO table
│   ├── WorkOrderDetail.tsx     # WO detail with tabs + ops intel
│   ├── EstimatesList.tsx       # Estimates table
│   └── DailyReport.tsx         # Daily manager report
├── data/
│   └── scenarios.ts            # Synthetic data (estimates + WOs)
├── lib/
│   ├── detector.ts             # Detection engine rules
│   └── utils.ts                # Formatting utilities
├── store/
│   └── AppStore.tsx            # Global state (activity log, etc.)
├── types.ts                    # TypeScript interfaces
├── App.tsx                     # Router setup
└── main.tsx                    # Entry point
```

## Key Design Decisions

### In-Context Intelligence
Issues appear **within the workflow**, not as a separate dashboard:
- Alert banners on work order detail pages
- Issue counts in work order table
- Right-side panel provides details without leaving the page

### Deterministic + Explainable
- All detection uses explicit rules (no black-box ML)
- "Show Evidence" expands to show exact rule data
- Menu paths reference real DockMaster screens

### Human-in-the-Loop
- System only recommends actions
- "Open in DockMaster" is mocked (would navigate in real app)
- No automatic changes to data

### Manager-Focused Daily Report
- Designed for morning review by service managers
- Groups issues by actionability
- Links directly to problem areas

## DockMaster Menu Paths (Used)

All paths reference official DockMaster documentation:
- `Service Management > Maintenance Functions > Estimates`
- `Service Management > Maintenance Functions > Work Orders`
- `Service Management > Billing/Closing > Work Order Billing Basics`
- `Service Management > Billing/Closing > Bill Work Order Charges`
- `Service Management > Billing/Closing > Open/Close Work Order Operations`

## What's Mocked

- User authentication
- Real DockMaster API/database
- Invoice generation (button shows alert)
- "Open in DockMaster" navigation (logs to activity)
- Date filtering on Daily Report

## What's NOT Included

- Predictive analytics or forecasting
- Historical trend analysis
- Email/Slack notifications
- GenAI explanation endpoint (optional feature)
- Multi-marina support
- User preferences/settings

## Future Enhancements (Not Implemented)

- Real-time WebSocket updates
- Email alerts for critical issues
- Custom rule configuration per marina
- Historical issue trend charts
- Integration with actual DockMaster API
- One-click action execution

## Build for Production

```bash
npm run build
# Outputs to dist/ directory
npm run preview
# Preview production build locally
```

## Case Study Mapping

This prototype demonstrates:

1. **Workflow Intelligence Layer** - Shows how AI detects gaps in complex workflows
2. **Actionable Guidance** - Provides specific next steps tied to real software screens
3. **Business Impact Focus** - Explains revenue/operational consequences
4. **Grounded Reasoning** - All recommendations reference actual DockMaster paths
5. **Seamless Integration** - Feels like built-in feature, not bolt-on tool

## License

This is a case study prototype for demonstration purposes only.
