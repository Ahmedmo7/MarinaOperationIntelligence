# DockMaster Operational Intelligence - Technical Overview

## System Architecture

This application implements a two-layer architecture for marina workflow intelligence:

```
┌─────────────────────────────────────────────────────────┐
│                    Presentation Layer                    │
│         Streamlit UI (ui.py) | Flask API                │
└────────────────────────┬────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│                   Detection Engine                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Loader     │→ │   Detector   │→ │ LLM Explainer│  │
│  │ (JSON data)  │  │ (Rule-based) │  │ (GPT-4 opt.) │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### Core Principle: Deterministic Detection + AI Explanation

**Detection is deterministic** - All business logic uses explicit rules, no AI.
**Explanation is AI-powered** - GPT-4 translates technical findings into actionable guidance.

This separation ensures:

- Testable, debuggable detection logic
- No AI hallucinations affecting business decisions
- Graceful degradation when OpenAI is unavailable

---

## Component Breakdown

### 1. Data Layer (`engine/loader.py` + `engine/models.py`)

**Purpose**: Load synthetic scenario data from JSON fixtures.

**Models** (Pydantic):

- `Scenario` - Complete workflow snapshot
- `WorkOrder` - Service orders with operations and charges
- `Estimate` - Customer quotes/estimates
- `Operation` - Individual work items
- `Charge` - Labor, parts, misc costs
- `Invoice` - Generated billing records
- `Issue` - Detected workflow problems

**Data Source**: `app/data/scenarios/*.json`

### 2. Detection Engine (`engine/detector.py`)

**Purpose**: Rule-based workflow gap detection.

**Detection Rules**:

| Rule                        | Condition                                                      | Severity |
| --------------------------- | -------------------------------------------------------------- | -------- |
| Approved Estimate w/o WO    | `estimate.status == "approved"` AND no linked work order       | HIGH     |
| Completed Work Not Billed   | `wo.status == "complete"` AND unbilled charges exist           | HIGH     |
| Billing Blocked             | Missing required fields (GL account, end dates)                | HIGH     |
| Cannot Close WO             | `wo.status == "complete"` AND operations have unbilled charges | HIGH     |
| Progress Billing Incomplete | Previous invoices exist AND unbilled charges remain            | MEDIUM   |

**Output**: List of `Issue` objects with:

- `issue_id` - Unique identifier
- `title` - Brief description
- `severity` - high/medium/low
- `evidence` - Array of supporting facts
- `recommended_action` - What to do
- `suggested_screen_path` - Where to navigate in DockMaster

### 3. LLM Layer (`engine/llm.py`)

**Purpose**: Transform technical issues into human-friendly explanations.

#### Method 1: `explain(scenario, issues)`

Converts detected issues into structured explanations.

**OpenAI Configuration**:

```python
model: "gpt-4o"
temperature: 0.3          # Low for consistency
response_format: "json_object"
```

**Input Prompt Structure**:

```
SCENARIO: [scenario_id]
Description: [description]

SCENARIO STATE:
- Estimates: X
- Work Orders: Y
  [detailed state data]

DETECTED ISSUES (N):
Issue ID: [id]
Title: [title]
Severity: [severity]
Evidence:
  - [fact 1]
  - [fact 2]
```

**Output Schema**:

```json
{
  "summary": "Brief overview",
  "issues": [
    {
      "issue_id": "matching_input_id",
      "what": "Clear problem description",
      "why_it_matters": "Business impact (revenue/ops)",
      "next_steps": ["Step 1", "Step 2"],
      "dockmaster_path": "Navigation path",
      "confidence": "high|medium|low"
    }
  ]
}
```

**Constraints in System Prompt**:

- Must return valid JSON matching exact schema
- Use ONLY evidence provided, no invention
- Reference ONLY DockMaster paths from detection
- Focus on revenue/operational impact
- Keep explanations concise and actionable

**Fallback**: If OpenAI unavailable, returns basic explanations without AI enhancement.

#### Method 2: `generate_daily_summary(issues, unbilled_total, wo_count)`

Generates executive summary paragraph for daily reports.

**OpenAI Configuration**:

```python
model: "gpt-4o"
temperature: 0.7          # Higher for natural writing
max_tokens: 300
```

**Output**: 2-3 sentence professional summary highlighting critical issues and dollar amounts.

---

## Application Screenshots

### Dashboard Overview

The main dashboard provides at-a-glance metrics for operational intelligence:

![Dashboard](images/Dashboard.png)

**Key Features**:

- Real-time unbilled revenue tracking
- Billing blocker alerts
- Approved estimates without work orders
- Operational intelligence alerts table

### Daily Report

AI-generated daily intelligence summary highlighting critical revenue and workflow impacts:

![Daily Report - Summary](images/Daily%20Report%201.png)

The report automatically categorizes issues into actionable sections:

![Daily Report - Details](images/Daily%20Report%202.png)

**Report Sections**:

- **Revenue at Risk**: Completed work with unbilled charges
- **Billing Blockers**: Work orders blocked by missing data
- **Completed Work Not Billed**: Ready for invoicing
- **Progress Billing Follow-ups**: Remaining charges to bill

![Daily Report - Action Items](images/Daily%20Report%203.png)

### Work Order Intelligence

Inline operational intelligence integrated directly into work order details:

![Work Order Detail](images/Work%20Order%20Page.png)

**Contextual Alerts**:

- Issue detection specific to the current work order
- Suggested navigation paths
- Resolution steps with evidence
- Severity-based prioritization

### Operational Intelligence Panel

Detailed issue explanations with actionable guidance:

![Operational Intelligence Panel](images/Work%20Order%20Insights.png)

**For Each Issue**:

- Clear description of what's wrong
- Why it matters (business impact)
- Suggested DockMaster navigation path
- Primary action button
- Expandable resolution steps and evidence

---

## Production Considerations

1. **Error Handling**: Add comprehensive logging and monitoring
2. **API Key Management**: Use secrets manager, not environment variables
3. **Rate Limiting**: Implement OpenAI rate limit handling
4. **Caching**: Cache LLM responses for identical scenarios
5. **Async Processing**: Use async/await for LLM calls
6. **Database**: Replace JSON fixtures with real database
7. **Authentication**: Add user authentication to API
8. **Monitoring**: Track detection accuracy, LLM costs, error rates
