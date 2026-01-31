"""Rule-based workflow issue detection."""
from typing import List
from .models import Scenario, Issue, WorkOrder, Operation


class WorkflowDetector:

    def detect(self, scenario: Scenario) -> List[Issue]:
        issues = []

        issues.extend(self._detect_approved_estimate_no_wo(scenario))
        issues.extend(self._detect_completed_wo_not_billed(scenario))
        issues.extend(self._detect_progress_billing_unbilled_charges(scenario))
        issues.extend(self._detect_billing_blocked(scenario))
        issues.extend(self._detect_cannot_close_unbilled_operations(scenario))

        return issues

    def _detect_approved_estimate_no_wo(self, scenario: Scenario) -> List[Issue]:
        issues = []

        for estimate in scenario.estimates:
            if estimate.status == "approved":
                wo_exists = any(
                    wo.source_estimate_id == estimate.id
                    for wo in scenario.work_orders
                )

                if not wo_exists:
                    issues.append(Issue(
                        issue_id=f"estimate_{estimate.id}_no_wo",
                        title=f"Approved estimate {estimate.id} has no work order",
                        severity="high",
                        evidence=[
                            f"Estimate {estimate.id} status: approved",
                            f"Approved at: {estimate.approved_at}",
                            f"Total amount: ${estimate.total_amount:,.2f}",
                            f"No work order found with source_estimate_id={estimate.id}"
                        ],
                        recommended_action="Create work order from approved estimate (F9)",
                        suggested_screen_path="Service Management > Work Orders > Create WO from F9"
                    ))

        return issues

    def _detect_completed_wo_not_billed(self, scenario: Scenario) -> List[Issue]:
        issues = []

        for wo in scenario.work_orders:
            if wo.status in ["complete", "closed"]:
                all_charges = []
                for op in wo.operations:
                    all_charges.extend(op.charges)

                unbilled_charges = [c for c in all_charges if not c.billed]

                if unbilled_charges and not wo.invoices:
                    total_unbilled = sum(c.amount for c in unbilled_charges)
                    issues.append(Issue(
                        issue_id=f"wo_{wo.id}_not_billed",
                        title=f"Completed work order {wo.id} has unbilled charges",
                        severity="high",
                        evidence=[
                            f"Work order {wo.id} status: {wo.status}",
                            f"Total unbilled charges: ${total_unbilled:,.2f}",
                            f"Number of unbilled charges: {len(unbilled_charges)}",
                            f"Invoices generated: {len(wo.invoices)}"
                        ],
                        recommended_action="Bill work order charges",
                        suggested_screen_path="Service Management > Billing/Closing > Bill Charges"
                    ))

        return issues

    def _detect_progress_billing_unbilled_charges(self, scenario: Scenario) -> List[Issue]:
        issues = []

        for wo in scenario.work_orders:
            if wo.invoices:
                billed_charge_ids = set()
                for invoice in wo.invoices:
                    billed_charge_ids.update(invoice.charge_ids)

                all_charges = []
                for op in wo.operations:
                    all_charges.extend(op.charges)

                unbilled_charges = [
                    c for c in all_charges
                    if c.id not in billed_charge_ids and not c.billed
                ]

                if unbilled_charges:
                    total_unbilled = sum(c.amount for c in unbilled_charges)
                    total_billed = sum(inv.total for inv in wo.invoices)

                    issues.append(Issue(
                        issue_id=f"wo_{wo.id}_progress_billing_remaining",
                        title=f"Work order {wo.id} has unbilled charges after progress billing",
                        severity="medium",
                        evidence=[
                            f"Work order {wo.id} has {len(wo.invoices)} previous invoice(s)",
                            f"Total previously billed: ${total_billed:,.2f}",
                            f"Remaining unbilled charges: {len(unbilled_charges)}",
                            f"Remaining unbilled amount: ${total_unbilled:,.2f}"
                        ],
                        recommended_action="Generate final invoice for remaining charges",
                        suggested_screen_path="Service Management > Billing/Closing > Bill Charges (Progress Billing)"
                    ))

        return issues

    def _detect_billing_blocked(self, scenario: Scenario) -> List[Issue]:
        issues = []

        for wo in scenario.work_orders:
            blocking_reasons = []

            for op in wo.operations:
                if not op.gl_account_present:
                    blocking_reasons.append(
                        f"Operation {op.id} ({op.operation_code}) missing GL account"
                    )

                for charge in op.charges:
                    if not charge.billed and charge.end_date is None:
                        blocking_reasons.append(
                            f"Charge {charge.id} ({charge.kind}) missing end_date"
                        )

            if blocking_reasons:
                issues.append(Issue(
                    issue_id=f"wo_{wo.id}_billing_blocked",
                    title=f"Billing blocked for work order {wo.id}",
                    severity="high",
                    evidence=[
                        f"Work order {wo.id} cannot be billed",
                        f"Blocking issues found: {len(blocking_reasons)}"
                    ] + blocking_reasons,
                    recommended_action="Exit billing, fix missing required fields, retry",
                    suggested_screen_path="Service Management > Work Orders > Edit WO/Operations"
                ))

        return issues

    def _detect_cannot_close_unbilled_operations(self, scenario: Scenario) -> List[Issue]:
        issues = []

        for wo in scenario.work_orders:
            if wo.status == "complete":
                unbilled_operations = []

                for op in wo.operations:
                    if op.status != "closed":
                        unbilled_charges = [c for c in op.charges if not c.billed]
                        if unbilled_charges:
                            total_unbilled = sum(c.amount for c in unbilled_charges)
                            unbilled_operations.append(
                                f"Operation {op.id} ({op.operation_code}): "
                                f"${total_unbilled:,.2f} unbilled"
                            )

                if unbilled_operations:
                    issues.append(Issue(
                        issue_id=f"wo_{wo.id}_cannot_close",
                        title=f"Cannot close work order {wo.id} - unbilled operations",
                        severity="high",
                        evidence=[
                            f"Work order {wo.id} status: {wo.status}",
                            f"Operations with unbilled charges: {len(unbilled_operations)}"
                        ] + unbilled_operations,
                        recommended_action="Bill remaining charges before closing operations",
                        suggested_screen_path="Service Management > Billing/Closing > Open/Close Operations"
                    ))

        return issues
