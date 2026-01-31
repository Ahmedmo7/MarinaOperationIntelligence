"""Flask API server for DockMaster Operational Intelligence."""
from flask import Flask, jsonify, request, session
from flask_cors import CORS
from datetime import datetime, timedelta
from typing import List, Dict, Any
import json
from pathlib import Path
import uuid
import random

from .engine.models import Scenario, WorkOrder, Estimate, Operation, Charge, Invoice, Issue
from .engine.detector import WorkflowDetector
from .engine.loader import ScenarioLoader
from .engine.llm import LLMExplainer

app = Flask(__name__)
app.secret_key = 'dockmaster-ops-intel-demo-key-change-in-production'
CORS(app, supports_credentials=True)

# Initialize detector and loader
detector = WorkflowDetector()
loader = ScenarioLoader()

session_nudges: Dict[str, Dict[str, Any]] = {}


def get_session_id() -> str:
    if 'session_id' not in session:
        session['session_id'] = str(uuid.uuid4())
    return session['session_id']


def is_nudge_hidden(session_id: str, nudge_id: str) -> bool:
    if session_id not in session_nudges:
        return False

    sess = session_nudges[session_id]

    if nudge_id in sess.get('dismissed', set()):
        return True

    snoozed = sess.get('snoozed', {})
    if nudge_id in snoozed:
        if datetime.now() < snoozed[nudge_id]:
            return True
        else:
            del snoozed[nudge_id]

    return False


def issue_to_nudge(issue: Issue, item_type: str, item_id: str) -> Dict[str, Any]:
    nudge_id = f"nudge_{issue.issue_id}"

    dismissable = issue.severity in ['low', 'medium']
    snoozable = issue.severity in ['medium', 'high']

    next_steps = [issue.recommended_action]

    doc_info = get_documentation_for_issue(issue.issue_id)

    return {
        'id': nudge_id,
        'itemType': item_type,
        'itemId': item_id,
        'severity': issue.severity,
        'shortTitle': issue.title,
        'message': issue.title,
        'whyItMatters': f"This {issue.severity} priority issue needs attention to maintain workflow integrity.",
        'suggestedPath': issue.suggested_screen_path,
        'primaryAction': {
            'label': issue.recommended_action,
            'route': f'/work-orders/{item_id}' if item_type == 'work_order' else f'/estimates/{item_id}'
        },
        'evidence': issue.evidence,
        'dismissable': dismissable,
        'snoozable': snoozable,
        'howToFix': doc_info['steps'],
        'documentationUrl': doc_info['docUrl']
    }


def get_documentation_for_issue(issue_id: str) -> Dict[str, Any]:

    if 'estimate' in issue_id and 'no_wo' in issue_id:
        return {
            'steps': [
                'Navigate to Service Management > Work Orders',
                'Use "Create from Estimate" function',
                'Select the approved estimate',
                'Review operations and charges for accuracy',
                'Save to generate the work order'
            ],
            'docUrl': 'https://docs.example.com/service-management/work-orders/create-from-estimate'
        }

    elif 'billing_blocked' in issue_id:
        return {
            'steps': [
                'Open the work order and navigate to Operations',
                'Check for missing required fields (GL accounts, end dates)',
                'Edit operations to add missing GL account codes',
                'Update charges with missing end dates',
                'Save changes and retry billing process'
            ],
            'docUrl': 'https://docs.example.com/billing/billing-requirements'
        }

    elif 'not_billed' in issue_id or 'unbilled' in issue_id:
        return {
            'steps': [
                'Navigate to Billing > Generate Invoices',
                'Select the work order to bill',
                'Review unbilled charges in the grid',
                'Generate invoice from selected charges',
                'Review invoice totals and post'
            ],
            'docUrl': 'https://docs.example.com/billing/generate-invoices'
        }

    elif 'cannot_close' in issue_id:
        return {
            'steps': [
                'First, complete billing for all unbilled charges',
                'Navigate to Operations > Close Operations',
                'Select operations ready to close',
                'Verify all charges are invoiced',
                'Close operations to finalize work order'
            ],
            'docUrl': 'https://docs.example.com/operations/close-operations'
        }

    elif 'progress_billing' in issue_id:
        return {
            'steps': [
                'Navigate to Billing > Generate Invoices',
                'Select the work order with partial billing',
                'Review remaining unbilled charges',
                'Generate final invoice for remaining amounts',
                'Post invoice to complete progress billing'
            ],
            'docUrl': 'https://docs.example.com/billing/progress-billing'
        }

    else:
        return {
            'steps': [
                'Review the issue details and evidence',
                'Navigate to the suggested screen path',
                'Complete the required workflow action',
                'Verify the issue is resolved'
            ],
            'docUrl': 'https://docs.example.com/service-management'
        }


def load_all_work_orders() -> List[WorkOrder]:
    work_orders = []
    scenario_ids = [
        'completed_work_order_not_billed',
        'progress_billing_remaining_unbilled_charges',
        'billing_blocked_missing_required_fields',
        'cannot_close_work_order_unbilled_operations'
    ]

    for scenario_id in scenario_ids:
        try:
            scenario = loader.load(scenario_id)
            work_orders.extend(scenario.work_orders)
        except:
            pass

    return work_orders


def load_all_estimates() -> List[Estimate]:
    estimates = []
    scenario_ids = [
        'approved_estimate_no_work_order',
    ]

    for scenario_id in scenario_ids:
        try:
            scenario = loader.load(scenario_id)
            estimates.extend(scenario.estimates)
        except:
            pass

    return estimates


def get_customer_name(customer_id: str) -> str:
    customers = {
        'CUST-123': 'Smith Marine',
        'CUST-456': 'Johnson Yacht Co',
        'CUST-789': 'Anderson Boats',
        'CUST-234': 'Pacific Sailing',
    }
    return customers.get(customer_id, f'Customer {customer_id}')


def get_boat_name(boat_id: str) -> str:
    boats = {
        'BOAT-456': 'Sea Breeze',
        'BOAT-789': 'Blue Horizon',
        'BOAT-123': 'Wave Runner',
        'BOAT-345': 'Ocean Star',
    }
    return boats.get(boat_id, f'Boat {boat_id}')


@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'timestamp': datetime.now().isoformat()})


@app.route('/api/demo/summary', methods=['GET'])
def get_dashboard_summary():
    work_orders = load_all_work_orders()
    estimates = load_all_estimates()
    session_id = get_session_id()

    # Calculate stats
    total_unbilled = 0
    billing_blockers = 0
    top_alerts = []

    for wo in work_orders:
        for op in wo.operations:
            for charge in op.charges:
                if not charge.billed:
                    total_unbilled += charge.amount

        scenario = Scenario(
            scenario_id='temp',
            description='',
            work_orders=[wo],
            estimates=[]
        )
        issues = detector.detect(scenario)

        for issue in issues:
            if 'billing_blocked' in issue.issue_id:
                billing_blockers += 1

        for issue in issues:
            if issue.severity == 'high':
                nudge_id = f"nudge_{issue.issue_id}"
                if not is_nudge_hidden(session_id, nudge_id):
                    top_alerts.append({
                        'itemType': 'work_order',
                        'itemId': wo.id,
                        'severity': issue.severity,
                        'title': issue.title,
                        'route': f'/work-orders/{wo.id}'
                    })

    for est in estimates:
        scenario = Scenario(
            scenario_id='temp',
            description='',
            work_orders=[],
            estimates=[est]
        )
        issues = detector.detect(scenario)

        for issue in issues:
            if issue.severity == 'high':
                nudge_id = f"nudge_{issue.issue_id}"
                if not is_nudge_hidden(session_id, nudge_id):
                    top_alerts.append({
                        'itemType': 'estimate',
                        'itemId': est.id,
                        'severity': issue.severity,
                        'title': issue.title,
                        'route': f'/estimates'
                    })

    # Limit top alerts to 10 most recent
    top_alerts = top_alerts[:10]

    return jsonify({
        'kpis': {
            'openWorkOrders': len([wo for wo in work_orders if wo.status == 'open']),
            'unbilledToday': total_unbilled,
            'billingBlockers': billing_blockers,
            'approvedEstimatesNoWO': len([e for e in estimates if e.status == 'approved'])
        },
        'topAlerts': top_alerts
    })


@app.route('/api/work-orders', methods=['GET'])
def list_work_orders():
    """List all work orders."""
    work_orders = load_all_work_orders()
    session_id = get_session_id()

    items = []
    for wo in work_orders:
        # Calculate unbilled amount
        unbilled = sum(
            c.amount for op in wo.operations
            for c in op.charges if not c.billed
        )

        # Count alerts (issues)
        scenario = Scenario(
            scenario_id='temp',
            description='',
            work_orders=[wo],
            estimates=[]
        )
        issues = detector.detect(scenario)

        # Filter out hidden nudges
        visible_issues = [
            i for i in issues
            if not is_nudge_hidden(session_id, f"nudge_{i.issue_id}")
        ]

        items.append({
            'id': wo.id,
            'customer': get_customer_name('CUST-123'),  # Default customer
            'boat': get_boat_name('BOAT-456'),  # Default boat
            'status': wo.status,
            'unbilledAmount': unbilled,
            'lastInvoicedAt': wo.invoices[-1].created_at if wo.invoices else None,
            'alertsCount': len(visible_issues)
        })

    return jsonify({'items': items})


@app.route('/api/work-orders/<wo_id>', methods=['GET'])
def get_work_order(wo_id: str):
    work_orders = load_all_work_orders()
    wo = next((w for w in work_orders if w.id == wo_id), None)

    if not wo:
        return jsonify({'error': 'Work order not found'}), 404

    # Run detection
    scenario = Scenario(
        scenario_id='temp',
        description='',
        work_orders=[wo],
        estimates=[]
    )
    issues = detector.detect(scenario)
    session_id = get_session_id()

    issues_response = []
    nudges_response = []

    for issue in issues:
        issues_response.append({
            'issueId': issue.issue_id,
            'severity': issue.severity,
            'what': issue.title,
            'whyItMatters': f"This {issue.severity} priority issue affects workflow completion and revenue.",
            'nextSteps': [issue.recommended_action],
            'dockmasterPath': issue.suggested_screen_path,
            'evidence': issue.evidence
        })

        nudge = issue_to_nudge(issue, 'work_order', wo_id)

        if not is_nudge_hidden(session_id, nudge['id']):
            nudges_response.append(nudge)

    work_order_response = {
        'id': wo.id,
        'customerName': get_customer_name('CUST-123'),
        'boatName': get_boat_name('BOAT-456'),
        'status': wo.status,
        'type': wo.order_type,
        'createdAt': wo.created_at,
        'operations': [
            {
                'id': op.id,
                'operationCode': op.operation_code,
                'description': op.description,
                'status': op.status,
                'glAccountPresent': op.gl_account_present,
                'charges': [
                    {
                        'id': c.id,
                        'kind': c.kind,
                        'amount': c.amount,
                        'startDate': c.start_date,
                        'endDate': c.end_date,
                        'billed': c.billed
                    }
                    for c in op.charges
                ]
            }
            for op in wo.operations
        ],
        'invoices': [
            {
                'id': inv.id,
                'createdAt': inv.created_at,
                'chargeIds': inv.charge_ids,
                'total': inv.total
            }
            for inv in wo.invoices
        ]
    }

    return jsonify({
        'workOrder': work_order_response,
        'issues': issues_response,
        'nudges': nudges_response
    })


@app.route('/api/work-orders/<wo_id>/analyze', methods=['POST'])
def analyze_work_order(wo_id: str):
    # Just return the updated work order details
    return get_work_order(wo_id)


@app.route('/api/work-orders/<wo_id>/demo-generate-invoice', methods=['POST'])
def demo_generate_invoice(wo_id: str):
    work_orders = load_all_work_orders()
    wo = next((w for w in work_orders if w.id == wo_id), None)

    if not wo:
        return jsonify({'error': 'Work order not found'}), 404

    for op in wo.operations:
        for charge in op.charges:
            charge.billed = True

    new_invoice = Invoice(
        id=f'INV-{len(wo.invoices) + 1:04d}',
        work_order_id=wo_id,
        created_at=datetime.now().isoformat(),
        charge_ids=[c.id for op in wo.operations for c in op.charges if c.billed],
        total=sum(c.amount for op in wo.operations for c in op.charges if c.billed)
    )
    wo.invoices.append(new_invoice)

    return get_work_order(wo_id)


@app.route('/api/estimates', methods=['GET'])
def list_estimates():
    estimates = load_all_estimates()
    work_orders = load_all_work_orders()

    items = []
    for est in estimates:
        has_wo = any(wo.source_estimate_id == est.id for wo in work_orders)

        items.append({
            'id': est.id,
            'customer': get_customer_name(est.customer_id),
            'boat': get_boat_name(est.boat_id),
            'status': est.status,
            'approvedAt': est.approved_at,
            'totalAmount': est.total_amount,
            'hasWorkOrder': has_wo
        })

    return jsonify({'items': items})


@app.route('/api/estimates/<est_id>/demo-create-work-order', methods=['POST'])
def demo_create_work_order(est_id: str):
    """Demo: Simulate creating a work order from an estimate."""
    # In a real system, this would create a new work order
    # For demo, just return success
    return jsonify({'ok': True, 'message': 'Work order would be created'})


@app.route('/api/demo/daily-report', methods=['GET'])
def get_daily_report():
    """Get daily report with aggregated workflow intelligence."""
    work_orders = load_all_work_orders()
    estimates = load_all_estimates()
    session_id = get_session_id()

    # Collect all issues for LLM summary
    all_issues = []
    total_unbilled = 0

    # Revenue at risk - completed WOs with unbilled charges
    revenue_at_risk = []
    for wo in work_orders:
        if wo.status in ['complete', 'closed']:
            unbilled = sum(c.amount for op in wo.operations for c in op.charges if not c.billed)
            if unbilled > 0:
                total_unbilled += unbilled
                revenue_at_risk.append({
                    'id': wo.id,
                    'customer': get_customer_name('CUST-123'),
                    'status': wo.status,
                    'unbilled': unbilled,
                    'route': f'/work-orders/{wo.id}/billing'
                })

    # Billing blockers
    billing_blockers = []
    for wo in work_orders:
        scenario = Scenario(scenario_id='temp', description='', work_orders=[wo], estimates=[])
        issues = detector.detect(scenario)
        for issue in issues:
            all_issues.append((wo.id, issue))
            if 'billing_blocked' in issue.issue_id:
                billing_blockers.append({
                    'id': wo.id,
                    'title': issue.title,
                    'severity': issue.severity,
                    'route': f'/work-orders/{wo.id}'
                })

    # Completed not billed
    completed_not_billed = []
    for wo in work_orders:
        if wo.status == 'complete' and not wo.invoices:
            unbilled = sum(c.amount for op in wo.operations for c in op.charges if not c.billed)
            if unbilled > 0:
                completed_not_billed.append({
                    'id': wo.id,
                    'customer': get_customer_name('CUST-123'),
                    'unbilled': unbilled,
                    'route': f'/work-orders/{wo.id}/billing'
                })

    # Progress billing follow-ups
    progress_billing_followups = []
    for wo in work_orders:
        if wo.invoices:
            unbilled = sum(c.amount for op in wo.operations for c in op.charges if not c.billed)
            if unbilled > 0:
                progress_billing_followups.append({
                    'id': wo.id,
                    'customer': get_customer_name('CUST-123'),
                    'invoiceCount': len(wo.invoices),
                    'unbilled': unbilled,
                    'route': f'/work-orders/{wo.id}/billing'
                })

    # Follow-ups (all nudges aggregated)
    follow_ups = []
    for wo in work_orders:
        scenario = Scenario(scenario_id='temp', description='', work_orders=[wo], estimates=[])
        issues = detector.detect(scenario)
        for issue in issues:
            nudge = issue_to_nudge(issue, 'work_order', wo.id)
            if not is_nudge_hidden(session_id, nudge['id']):
                follow_ups.append(nudge)

    # Generate LLM summary
    llm_summary = None
    try:
        explainer = LLMExplainer()
        llm_summary = explainer.generate_daily_summary(all_issues, total_unbilled, len(work_orders))
    except ValueError:
        # No API key set, use fallback
        llm_summary = (
            f"Today's operational intelligence scan identified **{len(all_issues)} workflow issues** across "
            f"{len(work_orders)} active work orders, with **${total_unbilled:,.2f} in unbilled revenue**. "
            f"Review the sections below for detailed action items to maintain cash flow and operational efficiency."
        )
    except Exception as e:
        print(f"Warning: LLM summary generation failed: {e}")
        llm_summary = (
            f"Detected {len(all_issues)} workflow issues across {len(work_orders)} work orders. "
            f"Total unbilled: ${total_unbilled:,.2f}. See details below."
        )

    return jsonify({
        'date': datetime.now().strftime('%Y-%m-%d'),
        'summary': llm_summary,
        'revenueAtRisk': revenue_at_risk,
        'billingBlockers': billing_blockers,
        'completedNotBilled': completed_not_billed,
        'progressBillingFollowups': progress_billing_followups,
        'followUps': follow_ups
    })


@app.route('/api/nudges/<nudge_id>/dismiss', methods=['POST'])
def dismiss_nudge(nudge_id: str):
    session_id = get_session_id()

    if session_id not in session_nudges:
        session_nudges[session_id] = {'dismissed': set(), 'snoozed': {}}

    session_nudges[session_id]['dismissed'].add(nudge_id)

    return jsonify({'ok': True})


@app.route('/api/nudges/<nudge_id>/snooze', methods=['POST'])
def snooze_nudge(nudge_id: str):
    session_id = get_session_id()

    if session_id not in session_nudges:
        session_nudges[session_id] = {'dismissed': set(), 'snoozed': {}}

    # Snooze for 5 minutes
    expire_time = datetime.now() + timedelta(minutes=5)
    session_nudges[session_id]['snoozed'][nudge_id] = expire_time

    return jsonify({'ok': True, 'snoozedUntil': expire_time.isoformat()})


if __name__ == '__main__':
    print("🚀 Starting DockMaster API Server...")
    print("📡 Server running at http://localhost:8000")
    print("🔗 CORS enabled for React frontend")
    print()
    app.run(host='0.0.0.0', port=8000, debug=True)
