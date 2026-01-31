import { Estimate, WorkOrder, Issue } from '../types';

export function detectIssuesForEstimate(estimate: Estimate, allWorkOrders: WorkOrder[]): Issue[] {
  const issues: Issue[] = [];

  // Rule: Approved estimate without work order
  if (estimate.status === 'approved') {
    const hasWorkOrder = allWorkOrders.some(wo => wo.sourceEstimateId === estimate.id);

    if (!hasWorkOrder) {
      issues.push({
        issueId: `estimate_${estimate.id}_no_wo`,
        title: `Approved estimate ${estimate.id} has no work order`,
        severity: 'high',
        evidence: [
          `Estimate ${estimate.id} status: approved`,
          `Approved at: ${estimate.approvedAt}`,
          `Total amount: $${estimate.totalAmount.toFixed(2)}`,
          `No work order found with source_estimate_id=${estimate.id}`
        ],
        dockmasterPath: 'Service Management > Maintenance Functions > Work Orders',
        recommendedAction: 'Create work order from approved estimate',
        what: `Estimate ${estimate.id} was approved on ${estimate.approvedAt?.split('T')[0]} for $${estimate.totalAmount.toFixed(2)}, but no work order has been created to schedule and track the actual service work.`,
        whyItMatters: 'Without a work order, the approved work cannot be scheduled, tracked, or billed. This delays revenue recognition and may result in customer service issues if the work is not performed promptly.',
        nextSteps: [
          'Navigate to Service Management > Maintenance Functions > Work Orders',
          `Create new work order from estimate ${estimate.id}`,
          'Verify operations and charges are copied correctly',
          'Assign technicians and schedule work'
        ]
      });
    }
  }

  return issues;
}

export function detectIssuesForWorkOrder(workOrder: WorkOrder): Issue[] {
  const issues: Issue[] = [];

  // Calculate totals
  const allCharges = workOrder.operations.flatMap(op => op.charges);
  const totalCharges = allCharges.reduce((sum, c) => sum + c.amount, 0);
  const unbilledCharges = allCharges.filter(c => !c.billed);
  const totalUnbilled = unbilledCharges.reduce((sum, c) => sum + c.amount, 0);

  // Rule 1: Completed work order not billed
  if (workOrder.status === 'complete' && unbilledCharges.length > 0 && workOrder.invoices.length === 0) {
    issues.push({
      issueId: `wo_${workOrder.id}_not_billed`,
      title: `Completed work order ${workOrder.id} has unbilled charges`,
      severity: 'high',
      evidence: [
        `Work order ${workOrder.id} status: ${workOrder.status}`,
        `Total unbilled charges: $${totalUnbilled.toFixed(2)}`,
        `Number of unbilled charges: ${unbilledCharges.length}`,
        `Invoices generated: ${workOrder.invoices.length}`
      ],
      dockmasterPath: 'Service Management > Billing/Closing > Bill Work Order Charges',
      recommendedAction: 'Bill work order charges',
      what: `The work order ${workOrder.id} is marked as complete, but the charges totaling $${totalUnbilled.toFixed(2)} have not been billed.`,
      whyItMatters: 'Unbilled charges result in revenue leakage, impacting the marina\'s financial performance and cash flow.',
      nextSteps: [
        'Navigate to Service Management > Billing/Closing > Bill Work Order Charges',
        `Generate and send the invoice for the unbilled charges of $${totalUnbilled.toFixed(2)}`
      ]
    });
  }

  // Rule 2: Progress billing with remaining unbilled charges
  if (workOrder.invoices.length > 0 && totalUnbilled > 0) {
    const totalBilled = workOrder.invoices.reduce((sum, inv) => sum + inv.total, 0);

    issues.push({
      issueId: `wo_${workOrder.id}_progress_billing_remaining`,
      title: `Work order ${workOrder.id} has unbilled charges after progress billing`,
      severity: 'medium',
      evidence: [
        `Work order ${workOrder.id} has ${workOrder.invoices.length} previous invoice(s)`,
        `Total previously billed: $${totalBilled.toFixed(2)}`,
        `Remaining unbilled charges: ${unbilledCharges.length}`,
        `Remaining unbilled amount: $${totalUnbilled.toFixed(2)}`
      ],
      dockmasterPath: 'Service Management > Billing/Closing > Bill Work Order Charges',
      recommendedAction: 'Generate final invoice for remaining charges',
      what: `Work order ${workOrder.id} has been partially invoiced (${workOrder.invoices.length} invoice(s) for $${totalBilled.toFixed(2)}), but $${totalUnbilled.toFixed(2)} in charges remain unbilled.`,
      whyItMatters: 'Incomplete billing leaves revenue on the table and creates AR reconciliation issues. Final invoices need to be generated to capture all work performed.',
      nextSteps: [
        'Navigate to Service Management > Billing/Closing > Bill Work Order Charges',
        'Review remaining unbilled charges',
        'Generate final invoice for remaining work',
        'Close work order after final billing'
      ]
    });
  }

  // Rule 3: Billing blocked by missing required fields
  const blockingReasons: string[] = [];

  for (const op of workOrder.operations) {
    if (!op.glAccountPresent) {
      blockingReasons.push(`Operation ${op.id} (${op.operationCode}) missing GL account`);
    }

    for (const charge of op.charges) {
      if (!charge.billed && !charge.endDate) {
        blockingReasons.push(`Charge ${charge.id} (${charge.kind}) missing end_date`);
      }
    }
  }

  if (blockingReasons.length > 0) {
    issues.push({
      issueId: `wo_${workOrder.id}_billing_blocked`,
      title: `Billing blocked for work order ${workOrder.id}`,
      severity: 'high',
      evidence: [
        `Work order ${workOrder.id} cannot be billed`,
        `Blocking issues found: ${blockingReasons.length}`,
        ...blockingReasons
      ],
      dockmasterPath: 'Service Management > Maintenance Functions > Work Orders',
      recommendedAction: 'Fix missing required fields before billing',
      what: `Billing is blocked for work order ${workOrder.id} due to ${blockingReasons.length} missing required field(s).`,
      whyItMatters: 'Missing required data prevents invoice generation and delays revenue collection. These issues must be resolved before billing can proceed.',
      nextSteps: [
        'Navigate to Service Management > Maintenance Functions > Work Orders',
        `Open work order ${workOrder.id}`,
        'Fix missing GL accounts on operations',
        'Add end dates to all completed charges',
        'Retry billing after data is corrected'
      ]
    });
  }

  // Rule 4: Cannot close work order - unbilled operations
  if (workOrder.status === 'complete' && totalUnbilled > 0) {
    const unbilledOperations = workOrder.operations.filter(op =>
      op.charges.some(c => !c.billed)
    );

    if (unbilledOperations.length > 0) {
      issues.push({
        issueId: `wo_${workOrder.id}_cannot_close`,
        title: `Cannot close work order ${workOrder.id} - unbilled operations`,
        severity: 'high',
        evidence: [
          `Work order ${workOrder.id} status: ${workOrder.status}`,
          `Operations with unbilled charges: ${unbilledOperations.length}`,
          ...unbilledOperations.map(op => {
            const opUnbilled = op.charges.filter(c => !c.billed).reduce((sum, c) => sum + c.amount, 0);
            return `Operation ${op.id} (${op.operationCode}): $${opUnbilled.toFixed(2)} unbilled`;
          })
        ],
        dockmasterPath: 'Service Management > Billing/Closing > Open/Close Work Order Operations',
        recommendedAction: 'Bill remaining charges before closing operations',
        what: `Work order ${workOrder.id} cannot be fully closed because ${unbilledOperations.length} operation(s) have unbilled charges totaling $${totalUnbilled.toFixed(2)}.`,
        whyItMatters: 'DockMaster prevents closing operations with unbilled charges to ensure all work is properly invoiced. This is a workflow control to prevent revenue leakage.',
        nextSteps: [
          'Navigate to Service Management > Billing/Closing > Bill Work Order Charges',
          'Bill all remaining charges',
          'Then navigate to Service Management > Billing/Closing > Open/Close Work Order Operations',
          'Close operations and work order'
        ]
      });
    }
  }

  return issues;
}

export function detectAllIssues(estimates: Estimate[], workOrders: WorkOrder[]): Issue[] {
  const issues: Issue[] = [];

  // Check all estimates
  for (const estimate of estimates) {
    issues.push(...detectIssuesForEstimate(estimate, workOrders));
  }

  // Check all work orders
  for (const workOrder of workOrders) {
    issues.push(...detectIssuesForWorkOrder(workOrder));
  }

  return issues;
}
