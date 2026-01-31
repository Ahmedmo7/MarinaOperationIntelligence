"""DockMaster Operational Intelligence - In-Product Demo Mode UI."""
import json
import sys
import random
from datetime import datetime
from pathlib import Path
from typing import Optional, Dict, Any, List
import streamlit as st
from dotenv import load_dotenv

# Add parent directory to path to enable absolute imports
parent_dir = Path(__file__).parent.parent
sys.path.insert(0, str(parent_dir))

from app.engine.loader import ScenarioLoader
from app.engine.detector import WorkflowDetector
from app.engine.llm import LLMExplainer
from app.engine.models import Scenario, Issue, LLMResponse
from app.scenarios_registry import SCENARIOS_REGISTRY, get_scenario_metadata, get_all_scenario_ids

load_dotenv()

st.set_page_config(
    page_title="DockMaster - Service Management",
    page_icon="⚓",
    layout="wide",
    initial_sidebar_state="expanded"
)

st.markdown("""
<style>
    /* Global spacing and typography */
    .main .block-container {
        padding-top: 1rem;
        padding-bottom: 0rem;
        max-width: 100%;
    }

    /* Header styling */
    .app-header {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        color: #1e293b;
        padding: 0.75rem 1rem;
        border-radius: 0.375rem;
        margin-bottom: 1rem;
        box-shadow: 0 1px 2px rgba(0,0,0,0.05);
    }

    .app-header h1 {
        margin: 0;
        font-size: 1.1rem;
        font-weight: 600;
        color: #1e293b;
    }

    .context-info {
        font-size: 0.85rem;
        color: #64748b;
        margin-top: 0.25rem;
    }

    /* Card styling */
    .card {
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 0.5rem;
        padding: 1rem;
        margin-bottom: 1rem;
        box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }

    .card-header {
        font-weight: 600;
        font-size: 1rem;
        margin-bottom: 0.75rem;
        color: #1f2937;
    }

    /* Scenario button styling */
    .scenario-button {
        background: white;
        border: 2px solid #e5e7eb;
        border-radius: 0.5rem;
        padding: 0.75rem;
        margin-bottom: 0.5rem;
        cursor: pointer;
        transition: all 0.2s;
    }

    .scenario-button:hover {
        border-color: #3b82f6;
        background: #eff6ff;
    }

    .scenario-button.active {
        border-color: #3b82f6;
        background: #dbeafe;
    }

    .scenario-title {
        font-weight: 600;
        color: #1f2937;
        font-size: 0.9rem;
    }

    .scenario-desc {
        font-size: 0.8rem;
        color: #6b7280;
        margin-top: 0.25rem;
    }

    /* Demo script styling */
    .demo-script {
        background: #fef3c7;
        border-left: 4px solid #f59e0b;
        padding: 1rem;
        border-radius: 0.375rem;
        margin: 1rem 0;
    }

    .demo-script-title {
        font-weight: 600;
        color: #92400e;
        margin-bottom: 0.5rem;
    }

    .demo-script ul {
        margin: 0;
        padding-left: 1.25rem;
    }

    .demo-script li {
        color: #78350f;
        font-size: 0.9rem;
        margin-bottom: 0.25rem;
    }

    /* Issue card */
    .issue-card {
        background: white;
        border-left: 4px solid #3b82f6;
        border-radius: 0.375rem;
        padding: 1rem;
        margin-bottom: 0.75rem;
        box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }

    .issue-card.severity-high {
        border-left-color: #dc2626;
    }

    .issue-card.severity-medium {
        border-left-color: #f59e0b;
    }

    .issue-card.severity-low {
        border-left-color: #3b82f6;
    }

    /* Badges */
    .badge {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 9999px;
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
    }

    .badge-high {
        background: #fee2e2;
        color: #991b1b;
    }

    .badge-medium {
        background: #fef3c7;
        color: #92400e;
    }

    .badge-low {
        background: #dbeafe;
        color: #1e40af;
    }

    .badge-status {
        background: #e0e7ff;
        color: #3730a3;
    }

    /* Status bar */
    .status-bar {
        background: #f9fafb;
        border-top: 1px solid #e5e7eb;
        padding: 0.5rem 1rem;
        font-size: 0.8rem;
        color: #6b7280;
        margin-top: 1rem;
    }

    /* Activity log */
    .activity-item {
        padding: 0.5rem 0;
        border-bottom: 1px solid #f3f4f6;
        font-size: 0.85rem;
        color: #4b5563;
    }

    .activity-time {
        color: #9ca3af;
        font-size: 0.75rem;
    }

    /* Empty state */
    .empty-state {
        text-align: center;
        padding: 3rem 2rem;
        color: #6b7280;
    }

    .empty-state-icon {
        font-size: 3rem;
        margin-bottom: 1rem;
    }

    /* Left nav styling */
    .nav-item {
        padding: 0.75rem 1rem;
        margin: 0.25rem 0;
        border-radius: 0.375rem;
        color: #374151;
        font-size: 0.9rem;
    }

    .nav-item.active {
        background: #eff6ff;
        color: #1e40af;
        font-weight: 600;
    }

    /* Reduce default Streamlit spacing */
    div[data-testid="stVerticalBlock"] > div {
        gap: 0.5rem;
    }

    /* Make tabs more compact */
    .stTabs [data-baseweb="tab-list"] {
        gap: 0.5rem;
    }

    .stTabs [data-baseweb="tab"] {
        padding: 0.5rem 1rem;
    }
</style>
""", unsafe_allow_html=True)


if 'activity_log' not in st.session_state:
    st.session_state.activity_log = []

if 'last_analysis_time' not in st.session_state:
    st.session_state.last_analysis_time = None

if 'active_scenario_id' not in st.session_state:
    # Auto-select first scenario on startup
    available_scenarios = get_all_scenario_ids()
    st.session_state.active_scenario_id = available_scenarios[0] if available_scenarios else None

if 'analysis_results' not in st.session_state:
    st.session_state.analysis_results = None

if 'auto_run_enabled' not in st.session_state:
    st.session_state.auto_run_enabled = True

if 'initial_load_done' not in st.session_state:
    st.session_state.initial_load_done = False

@st.cache_data
def load_all_scenarios() -> Dict[str, Any]:
    loader = ScenarioLoader()
    scenarios = {}

    for scenario_id in loader.list_scenarios():
        try:
            scenario = loader.load(scenario_id)
            scenarios[scenario_id] = scenario
        except Exception as e:
            st.warning(f"Failed to load scenario {scenario_id}: {e}")

    return scenarios


def add_activity(message: str):
    """Add an activity log entry."""
    timestamp = datetime.now().strftime("%H:%M:%S")
    st.session_state.activity_log.insert(0, {
        'time': timestamp,
        'message': message
    })
    # Keep only last 10 entries
    st.session_state.activity_log = st.session_state.activity_log[:10]

def extract_context(scenario: Scenario) -> Dict[str, Any]:
    """Extract display context from scenario."""
    context = {
        'type': None,
        'id': None,
        'customer_id': None,
        'boat_id': None,
        'status': None,
        'total_amount': 0,
        'unbilled_amount': 0,
        'operations_count': 0,
        'invoice_status': 'none'
    }

    # Check for work orders first
    if scenario.work_orders:
        wo = scenario.work_orders[0]
        context['type'] = 'Work Order'
        context['id'] = wo.id
        context['status'] = wo.status
        context['operations_count'] = len(wo.operations)

        # Calculate totals
        total_charges = sum(
            c.amount for op in wo.operations for c in op.charges
        )
        unbilled_charges = sum(
            c.amount for op in wo.operations for c in op.charges if not c.billed
        )
        context['total_amount'] = total_charges
        context['unbilled_amount'] = unbilled_charges

        # Invoice status
        if wo.invoices:
            if unbilled_charges > 0:
                context['invoice_status'] = 'partial'
            else:
                context['invoice_status'] = 'final'
        else:
            context['invoice_status'] = 'none'

        # Try to get customer/boat from linked estimate
        if wo.source_estimate_id:
            est = next((e for e in scenario.estimates if e.id == wo.source_estimate_id), None)
            if est:
                context['customer_id'] = est.customer_id
                context['boat_id'] = est.boat_id

    # Fall back to estimate if no WO
    elif scenario.estimates:
        est = scenario.estimates[0]
        context['type'] = 'Estimate'
        context['id'] = est.id
        context['customer_id'] = est.customer_id
        context['boat_id'] = est.boat_id
        context['status'] = est.status
        context['total_amount'] = est.total_amount
        context['operations_count'] = len(est.operations)

    return context

def run_analysis(scenario_id: str) -> Dict[str, Any]:
    """Run the full analysis pipeline on a scenario."""
    scenarios_cache = load_all_scenarios()
    scenario = scenarios_cache[scenario_id]

    detector = WorkflowDetector()

    # Run detection
    issues = detector.detect(scenario)

    # Get LLM explanations
    try:
        explainer = LLMExplainer()
        llm_response = explainer.explain(scenario, issues)
    except ValueError:
        # No API key - use fallback
        add_activity("⚠️ Using fallback mode (no OpenAI API key)")
        explainer = LLMExplainer.__new__(LLMExplainer)
        llm_response = explainer._fallback_explanation(scenario, issues)
    except Exception as e:
        # LLM failed - use fallback
        add_activity(f"⚠️ LLM failed: {str(e)[:50]}... using fallback")
        explainer = LLMExplainer.__new__(LLMExplainer)
        llm_response = explainer._fallback_explanation(scenario, issues)

    return {
        'scenario': scenario,
        'issues': issues,
        'llm_response': llm_response,
        'context': extract_context(scenario)
    }

def render_severity_badge(severity: str) -> str:
    """Render a severity badge HTML."""
    badge_class = f"badge badge-{severity.lower()}"
    return f'<span class="{badge_class}">{severity}</span>'

def render_status_badge(status: str) -> str:
    """Render a status badge HTML."""
    return f'<span class="badge badge-status">{status}</span>'

def select_scenario(scenario_id: str, auto_run: bool = None):
    """Select a scenario and optionally run analysis."""
    if auto_run is None:
        auto_run = st.session_state.auto_run_enabled

    st.session_state.active_scenario_id = scenario_id
    add_activity(f"Selected: {get_scenario_metadata(scenario_id)['title']}")

    if auto_run:
        with st.spinner("Running analysis..."):
            results = run_analysis(scenario_id)
            st.session_state.analysis_results = results
            st.session_state.last_analysis_time = datetime.now()
            add_activity(f"✓ Analysis complete: {len(results['issues'])} issue(s)")
    else:
        st.session_state.analysis_results = None

# ============================================================================
# AUTO-LOAD FIRST SCENARIO ON STARTUP
# ============================================================================

if not st.session_state.initial_load_done and st.session_state.active_scenario_id:
    if st.session_state.auto_run_enabled:
        try:
            results = run_analysis(st.session_state.active_scenario_id)
            st.session_state.analysis_results = results
            st.session_state.last_analysis_time = datetime.now()
            add_activity("🚀 Demo mode initialized")
        except Exception as e:
            add_activity(f"⚠️ Auto-load failed: {str(e)[:50]}")
    st.session_state.initial_load_done = True

# ============================================================================
# MAIN UI LAYOUT
# ============================================================================

# Load scenarios
scenarios_cache = load_all_scenarios()
available_scenario_ids = list(scenarios_cache.keys())

# ============================================================================
# TOP HEADER
# ============================================================================

# Get current context
context = None
if st.session_state.analysis_results:
    context = st.session_state.analysis_results['context']

# Header
header_html = f"""
<div class="app-header">
    <h1>DockMaster - Service Management</h1>
    <div class="context-info">
"""

if context and context['id']:
    header_html += f"""
        {context['type']}: <strong>{context['id']}</strong>
    """
    if context['customer_id']:
        header_html += f" | Customer: <strong>{context['customer_id']}</strong>"
    if context['boat_id']:
        header_html += f" | Boat: <strong>{context['boat_id']}</strong>"
    if context['status']:
        header_html += f" | Status: {render_status_badge(context['status'].upper())}"
else:
    header_html += "Select a sample scenario to begin"

header_html += """
    </div>
</div>
"""

st.markdown(header_html, unsafe_allow_html=True)

# ============================================================================
# LEFT SIDEBAR (NAVIGATION + SAMPLE SCENARIOS)
# ============================================================================

with st.sidebar:
    st.markdown("### Navigation")

    nav_items = [
        ("Service Management", True),
        ("Billing/Closing", False),
        ("Inquiries", False),
        ("Reports", False),
        ("Settings", False)
    ]

    for label, active in nav_items:
        active_class = "active" if active else ""
        st.markdown(
            f'<div class="nav-item {active_class}">{label}</div>',
            unsafe_allow_html=True
        )

    st.markdown("---")

    st.markdown("### Sample Scenarios")

    for scenario_id in available_scenario_ids[:5]:
        metadata = get_scenario_metadata(scenario_id)
        is_active = scenario_id == st.session_state.active_scenario_id

        if st.button(
            metadata['title'],
            key=f"scenario_btn_{scenario_id}",
            use_container_width=True,
            type="primary" if is_active else "secondary"
        ):
            select_scenario(scenario_id)
            st.rerun()

    st.markdown("---")

    st.markdown("### Quick Actions")

    col1, col2 = st.columns(2)

    with col1:
        if st.button("Reset", use_container_width=True, help="Reset to first scenario"):
            select_scenario(available_scenario_ids[0])
            st.rerun()

    with col2:
        if st.button("Random", use_container_width=True, help="Load random scenario"):
            random_scenario = random.choice(available_scenario_ids)
            select_scenario(random_scenario)
            st.rerun()

    if st.button("Next Scenario", use_container_width=True, help="Cycle to next scenario"):
        current_idx = available_scenario_ids.index(st.session_state.active_scenario_id)
        next_idx = (current_idx + 1) % len(available_scenario_ids)
        select_scenario(available_scenario_ids[next_idx])
        st.rerun()

    st.markdown("---")

    st.markdown("### Settings")
    auto_run = st.toggle(
        "Auto-run analysis on scenario change",
        value=st.session_state.auto_run_enabled,
        key="auto_run_toggle"
    )

    if auto_run != st.session_state.auto_run_enabled:
        st.session_state.auto_run_enabled = auto_run
        add_activity(f"Auto-run: {'ON' if auto_run else 'OFF'}")

    st.markdown("---")

    # Activity log
    st.markdown("### Activity Log")
    if st.session_state.activity_log:
        for entry in st.session_state.activity_log[:5]:
            st.markdown(f"""
            <div class="activity-item">
                <div class="activity-time">{entry['time']}</div>
                <div>{entry['message']}</div>
            </div>
            """, unsafe_allow_html=True)
    else:
        st.markdown("*No activity yet*")

# ============================================================================
# MAIN WORKSPACE (LEFT 65%) + OPS INTELLIGENCE PANEL (RIGHT 35%)
# ============================================================================

if st.session_state.active_scenario_id:
    # Get current scenario metadata
    current_metadata = get_scenario_metadata(st.session_state.active_scenario_id)

    # Create two-column layout
    col_main, col_opsintel = st.columns([65, 35])

    # ========================================================================
    # MAIN WORKSPACE (LEFT SIDE)
    # ========================================================================

    with col_main:
        # Tabs for different views
        tab_overview, tab_workorder, tab_operations, tab_billing = st.tabs([
            "Overview",
            "Work Order",
            "Operations",
            "Billing"
        ])

        with tab_overview:
            st.markdown("### Scenario Overview")

            # Scenario info card
            st.markdown(f"**{current_metadata['title']}**")
            st.caption(current_metadata['description'])

            st.markdown("---")

            if not st.session_state.analysis_results:
                # Load scenario data
                try:
                    scenario = scenarios_cache[st.session_state.active_scenario_id]
                    context = extract_context(scenario)

                    # Display context panel
                    st.markdown('<div class="card">', unsafe_allow_html=True)
                    st.markdown('<div class="card-header">Current Context</div>', unsafe_allow_html=True)

                    col1, col2, col3 = st.columns(3)

                    with col1:
                        st.metric("Type", context['type'] or "N/A")
                        st.metric("ID", context['id'] or "N/A")

                    with col2:
                        st.metric("Status", context['status'] or "N/A")
                        st.metric("Operations", context['operations_count'])

                    with col3:
                        st.metric("Total Amount", f"${context['total_amount']:,.2f}")
                        if context['unbilled_amount'] > 0:
                            st.metric("Unbilled", f"${context['unbilled_amount']:,.2f}", delta="needs billing", delta_color="inverse")
                        else:
                            st.metric("Unbilled", "$0.00")

                    st.markdown('</div>', unsafe_allow_html=True)

                    # Run analysis button (manual mode)
                    st.markdown("---")
                    if st.button("Run Analysis", type="primary", use_container_width=True):
                        with st.spinner("Analyzing workflow..."):
                            results = run_analysis(st.session_state.active_scenario_id)
                            st.session_state.analysis_results = results
                            st.session_state.last_analysis_time = datetime.now()
                            add_activity(f"Ran analysis on {current_metadata['title']}")
                            st.rerun()

                except Exception as e:
                    st.error(f"Error loading scenario: {e}")

            else:
                # Show analysis summary in overview
                results = st.session_state.analysis_results
                context = results['context']
                llm_response = results['llm_response']

                # Context panel
                st.markdown('<div class="card">', unsafe_allow_html=True)
                st.markdown('<div class="card-header">Current Context</div>', unsafe_allow_html=True)

                col1, col2, col3 = st.columns(3)

                with col1:
                    st.metric("Type", context['type'] or "N/A")
                    st.metric("ID", context['id'] or "N/A")

                with col2:
                    st.metric("Status", context['status'] or "N/A")
                    st.metric("Operations", context['operations_count'])

                with col3:
                    st.metric("Total Amount", f"${context['total_amount']:,.2f}")
                    if context['unbilled_amount'] > 0:
                        st.metric("Unbilled", f"${context['unbilled_amount']:,.2f}", delta="needs billing", delta_color="inverse")
                    else:
                        st.metric("Unbilled", "$0.00")

                st.markdown('</div>', unsafe_allow_html=True)

                # Summary
                st.markdown("---")
                st.markdown("### Analysis Summary")
                st.info(llm_response.summary)

                # Demo script
                if current_metadata.get('demo_script'):
                    st.markdown("""
                    <div class="demo-script">
                        <div class="demo-script-title">Demo Guide</div>
                        <ul>
                    """, unsafe_allow_html=True)

                    for step in current_metadata['demo_script']:
                        st.markdown(f"<li>{step}</li>", unsafe_allow_html=True)

                    st.markdown("</ul></div>", unsafe_allow_html=True)

                # Re-run button
                col_rerun, col_next = st.columns([1, 1])
                with col_rerun:
                    if st.button("Re-run Analysis", use_container_width=True):
                        with st.spinner("Re-analyzing..."):
                            results = run_analysis(st.session_state.active_scenario_id)
                            st.session_state.analysis_results = results
                            st.session_state.last_analysis_time = datetime.now()
                            add_activity("Re-ran analysis")
                            st.rerun()

                with col_next:
                    current_idx = available_scenario_ids.index(st.session_state.active_scenario_id)
                    if current_idx < len(available_scenario_ids) - 1:
                        next_scenario = available_scenario_ids[current_idx + 1]
                        next_meta = get_scenario_metadata(next_scenario)
                        if st.button(f"Next: {next_meta['title'][:25]}...", use_container_width=True):
                            select_scenario(next_scenario)
                            st.rerun()

        with tab_workorder:
            st.markdown("### Work Order Details")

            if st.session_state.analysis_results:
                scenario = st.session_state.analysis_results['scenario']

                if scenario.work_orders:
                    wo = scenario.work_orders[0]

                    col1, col2 = st.columns(2)
                    with col1:
                        st.markdown("**Work Order ID:**")
                        st.code(wo.id)
                        st.markdown("**Status:**")
                        st.markdown(render_status_badge(wo.status.upper()), unsafe_allow_html=True)

                    with col2:
                        st.markdown("**Type:**")
                        st.write(wo.order_type)
                        st.markdown("**Created:**")
                        st.write(wo.created_at)

                    st.markdown("---")
                    st.markdown("**Operations:**")
                    for op in wo.operations:
                        with st.expander(f"Operation {op.id} - {op.operation_code}"):
                            st.write(f"**Status:** {op.status}")
                            st.write(f"**Description:** {op.description or 'N/A'}")
                            st.write(f"**Charges:** {len(op.charges)}")
                else:
                    st.info("No work order in this scenario (estimate only)")
            else:
                st.markdown('<div class="empty-state">', unsafe_allow_html=True)
                st.markdown("**Run analysis to view work order details**")
                st.markdown('</div>', unsafe_allow_html=True)

        with tab_operations:
            st.markdown("### Operations")

            if st.session_state.analysis_results:
                scenario = st.session_state.analysis_results['scenario']

                operations = []
                if scenario.work_orders:
                    operations = scenario.work_orders[0].operations
                elif scenario.estimates:
                    operations = scenario.estimates[0].operations

                if operations:
                    for op in operations:
                        st.markdown(f"**{op.operation_code}** - {op.status}")
                        st.write(f"Charges: {len(op.charges)}")
                        st.markdown("---")
                else:
                    st.info("No operations found")
            else:
                st.markdown('<div class="empty-state">', unsafe_allow_html=True)
                st.markdown("**Run analysis to view operations**")
                st.markdown('</div>', unsafe_allow_html=True)

        with tab_billing:
            st.markdown("### Billing Status")

            if st.session_state.analysis_results:
                results = st.session_state.analysis_results
                scenario = results['scenario']
                context = results['context']

                col1, col2, col3 = st.columns(3)

                with col1:
                    st.metric("Invoice Status", context['invoice_status'].upper())

                with col2:
                    st.metric("Total Charges", f"${context['total_amount']:,.2f}")

                with col3:
                    st.metric("Unbilled", f"${context['unbilled_amount']:,.2f}")

                st.markdown("---")

                if scenario.work_orders and scenario.work_orders[0].invoices:
                    st.markdown("**Invoices:**")
                    for inv in scenario.work_orders[0].invoices:
                        st.write(f"Invoice {inv.id} - ${inv.total:,.2f} ({inv.created_at})")
                else:
                    st.info("No invoices generated yet")
            else:
                st.markdown('<div class="empty-state">', unsafe_allow_html=True)
                st.markdown("**Run analysis to view billing status**")
                st.markdown('</div>', unsafe_allow_html=True)

    # ========================================================================
    # OPERATIONAL INTELLIGENCE PANEL (RIGHT SIDE)
    # ========================================================================

    with col_opsintel:
        st.markdown("### Operational Intelligence")

        if st.session_state.analysis_results:
            results = st.session_state.analysis_results
            issues = results['issues']
            llm_response = results['llm_response']

            if llm_response.issues:
                st.markdown(f"**{len(llm_response.issues)} issue(s) detected**")

                # Show expected vs actual
                expected = current_metadata.get('expected_issues', 0)
                if expected > 0:
                    st.caption(f"Expected: {expected} | Found: {len(llm_response.issues)}")

                st.markdown("---")

                # Render each issue as a card
                for idx, issue_exp in enumerate(llm_response.issues, 1):
                    # Find original issue for severity
                    original = next((i for i in issues if i.issue_id == issue_exp.issue_id), None)
                    severity = original.severity if original else "medium"

                    # Issue card
                    st.markdown(
                        f'<div class="issue-card severity-{severity}">',
                        unsafe_allow_html=True
                    )

                    # Header with severity badge
                    st.markdown(
                        f'{render_severity_badge(severity.upper())} **Issue {idx}**',
                        unsafe_allow_html=True
                    )

                    # Title
                    st.markdown(f"**{issue_exp.what[:80]}{'...' if len(issue_exp.what) > 80 else ''}**")

                    # Why it matters
                    st.markdown(f"{issue_exp.why_it_matters[:120]}{'...' if len(issue_exp.why_it_matters) > 120 else ''}")

                    # Next steps
                    with st.expander("Next Steps"):
                        for step_idx, step in enumerate(issue_exp.next_steps, 1):
                            st.markdown(f"{step_idx}. {step}")

                    # DockMaster path
                    st.caption(f"Path: {issue_exp.dockmaster_path}")

                    # Mock action button
                    if st.button(
                        "Open in DockMaster",
                        key=f"open_{issue_exp.issue_id}",
                        use_container_width=True
                    ):
                        st.toast(f"Would navigate to: {issue_exp.dockmaster_path}")
                        add_activity(f"Clicked: {issue_exp.dockmaster_path}")

                    # Show evidence expander
                    if original:
                        with st.expander("Show Evidence"):
                            for evidence in original.evidence:
                                st.caption(f"• {evidence}")

                    st.markdown('</div>', unsafe_allow_html=True)
                    st.markdown("")  # Spacing
            else:
                st.success("No issues detected")
        else:
            st.markdown('<div class="empty-state">', unsafe_allow_html=True)
            st.markdown("**Run analysis to see operational intelligence insights**")
            st.markdown('</div>', unsafe_allow_html=True)

else:
    # This shouldn't happen since we auto-select on startup
    st.markdown('<div class="empty-state" style="margin-top: 4rem;">', unsafe_allow_html=True)
    st.markdown("## Welcome to DockMaster Operational Intelligence")
    st.markdown("**Select a sample scenario from the sidebar**")
    st.markdown('</div>', unsafe_allow_html=True)

# ============================================================================
# STATUS BAR
# ============================================================================

status_text = ""
if st.session_state.last_analysis_time:
    timestamp = st.session_state.last_analysis_time.strftime("%Y-%m-%d %H:%M:%S")
    status_text = f"Last analyzed: {timestamp}"
else:
    status_text = "No analysis run yet"

if st.session_state.active_scenario_id:
    metadata = get_scenario_metadata(st.session_state.active_scenario_id)
    status_text += f" | Scenario: {metadata['title']}"

auto_status = "ON" if st.session_state.auto_run_enabled else "OFF"
status_text += f" | Auto-run: {auto_status}"

st.markdown(
    f'<div class="status-bar">{status_text}</div>',
    unsafe_allow_html=True
)
