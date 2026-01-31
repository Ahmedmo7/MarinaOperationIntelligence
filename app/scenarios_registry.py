"""Scenarios registry with metadata.\"\"\"

SCENARIOS_REGISTRY = {
    "approved_estimate_no_work_order": {
        "title": "Approved Estimate Without Work Order",
        "description": "Customer approved $4,250 estimate but work order was never created",
        "primary_type": "Estimate",
        "primary_id": "EST-2024-001",
        "expected_issues": 1,
        "demo_script": [
            "Notice the approved estimate in Overview with no linked Work Order",
            "Right panel shows HIGH severity: revenue at risk",
            "Click 'Open in DockMaster →' to simulate navigation to WO creation screen"
        ]
    },
    "completed_work_order_not_billed": {
        "title": "Completed Work Not Billed",
        "description": "Work order complete with $1,275 in unbilled charges",
        "primary_type": "Work Order",
        "primary_id": "WO-2024-042",
        "expected_issues": 2,
        "demo_script": [
            "Check Billing tab: invoice status shows 'NONE' despite work being complete",
            "Right panel detects 2 HIGH issues: unbilled charges + cannot close WO",
            "Expand 'Show Evidence' to see detection rule data"
        ]
    },
    "progress_billing_remaining_unbilled_charges": {
        "title": "Progress Billing Incomplete",
        "description": "Work order has 2 prior invoices but $850 remains unbilled",
        "primary_type": "Work Order",
        "primary_id": "WO-2024-078",
        "expected_issues": 1,
        "demo_script": [
            "View Billing tab: partial invoice status with remaining charges",
            "Right panel shows MEDIUM severity: final invoice needed",
            "Check Work Order tab to see previous invoices listed"
        ]
    },
    "billing_blocked_missing_required_fields": {
        "title": "Billing Blocked by Missing Data",
        "description": "Cannot bill $3,140 in charges due to missing GL account and dates",
        "primary_type": "Work Order",
        "primary_id": "WO-2024-055",
        "expected_issues": 3,
        "demo_script": [
            "Right panel shows 3 HIGH issues including blocked billing",
            "Expand 'Show Evidence' to see specific missing fields (GL account, end dates)",
            "Demonstrates how system prevents billing errors before they occur"
        ]
    },
    "cannot_close_work_order_unbilled_operations": {
        "title": "Cannot Close Work Order",
        "description": "Trying to close WO but operations have $920 unbilled charges",
        "primary_type": "Work Order",
        "primary_id": "WO-2024-103",
        "expected_issues": 1,
        "demo_script": [
            "Notice Work Order status is 'complete' but cannot fully close",
            "Right panel explains why: operations must be billed first",
            "Check Operations tab to see which operations are blocking closure"
        ]
    }
}

def get_scenario_metadata(scenario_id: str) -> dict:
    return SCENARIOS_REGISTRY.get(scenario_id, {
        "title": scenario_id.replace("_", " ").title(),
        "description": "Sample scenario",
        "primary_type": "Work Order",
        "primary_id": "N/A",
        "expected_issues": 0,
        "demo_script": []
    })

def get_all_scenario_ids() -> list[str]:
    """Get list of all registered scenario IDs."""
    