import { Estimate, WorkOrder } from '../types';

export const estimates: Estimate[] = [
  {
    id: 'EST-2024-001',
    customerId: 'CUST-456',
    customerName: 'Harbor Marine LLC',
    boatId: 'BOAT-789',
    boatName: 'Sea Breeze',
    status: 'approved',
    approvedAt: '2024-01-15T10:30:00Z',
    totalAmount: 4250.00,
    operations: [
      {
        id: 'EST-OP-001',
        operationCode: 'ENG-TUNE',
        status: 'open',
        glAccountPresent: true,
        description: 'Annual engine tune-up and service',
        charges: [
          {
            id: 'EST-CHG-001',
            kind: 'labor',
            amount: 850.00,
            startDate: '2024-01-15',
            billed: false
          },
          {
            id: 'EST-CHG-002',
            kind: 'parts',
            amount: 3400.00,
            startDate: '2024-01-15',
            billed: false
          }
        ]
      }
    ]
  }
];

export const workOrders: WorkOrder[] = [
  // S2: Completed work order not billed
  {
    id: 'WO-2024-042',
    customerId: 'CUST-123',
    customerName: 'Sunset Yachts Inc',
    boatId: 'BOAT-456',
    boatName: 'Wave Runner',
    status: 'complete',
    type: 'retail',
    createdAt: '2024-01-10T09:00:00Z',
    operations: [
      {
        id: 'WO-OP-042-01',
        operationCode: 'HULL-REPAIR',
        status: 'complete',
        glAccountPresent: true,
        description: 'Hull gelcoat repair',
        charges: [
          {
            id: 'WO-CHG-042-001',
            kind: 'labor',
            amount: 450.00,
            startDate: '2024-01-10',
            endDate: '2024-01-12',
            billed: false
          },
          {
            id: 'WO-CHG-042-002',
            kind: 'parts',
            amount: 325.00,
            startDate: '2024-01-10',
            endDate: '2024-01-12',
            billed: false
          }
        ]
      },
      {
        id: 'WO-OP-042-02',
        operationCode: 'PAINT-BOTTOM',
        status: 'complete',
        glAccountPresent: true,
        description: 'Bottom paint application',
        charges: [
          {
            id: 'WO-CHG-042-003',
            kind: 'labor',
            amount: 200.00,
            startDate: '2024-01-11',
            endDate: '2024-01-12',
            billed: false
          },
          {
            id: 'WO-CHG-042-004',
            kind: 'parts',
            amount: 300.00,
            startDate: '2024-01-11',
            endDate: '2024-01-12',
            billed: false
          }
        ]
      }
    ],
    invoices: []
  },

  // S3: Progress billing with remaining unbilled charges
  {
    id: 'WO-2024-078',
    sourceEstimateId: 'EST-2024-015',
    customerId: 'CUST-789',
    customerName: 'Marina Bay Services',
    boatId: 'BOAT-234',
    boatName: 'Blue Horizon',
    status: 'open',
    type: 'retail',
    createdAt: '2024-01-05T08:00:00Z',
    operations: [
      {
        id: 'WO-OP-078-01',
        operationCode: 'ENG-REBUILD',
        status: 'complete',
        glAccountPresent: true,
        description: 'Engine rebuild - phase 1',
        charges: [
          {
            id: 'WO-CHG-078-001',
            kind: 'labor',
            amount: 1200.00,
            startDate: '2024-01-05',
            endDate: '2024-01-08',
            billed: true
          },
          {
            id: 'WO-CHG-078-002',
            kind: 'parts',
            amount: 3500.00,
            startDate: '2024-01-05',
            endDate: '2024-01-08',
            billed: true
          }
        ]
      },
      {
        id: 'WO-OP-078-02',
        operationCode: 'ENG-REBUILD',
        status: 'complete',
        glAccountPresent: true,
        description: 'Engine rebuild - phase 2',
        charges: [
          {
            id: 'WO-CHG-078-003',
            kind: 'labor',
            amount: 850.00,
            startDate: '2024-01-12',
            endDate: '2024-01-15',
            billed: false
          }
        ]
      }
    ],
    invoices: [
      {
        id: 'INV-2024-001',
        createdAt: '2024-01-09T14:00:00Z',
        chargeIds: ['WO-CHG-078-001', 'WO-CHG-078-002'],
        total: 4700.00
      }
    ]
  },

  // S4: Billing blocked by missing required fields
  {
    id: 'WO-2024-055',
    customerId: 'CUST-345',
    customerName: 'Coastal Boats LLC',
    boatId: 'BOAT-567',
    boatName: 'Storm Chaser',
    status: 'complete',
    type: 'retail',
    createdAt: '2024-01-08T10:00:00Z',
    operations: [
      {
        id: 'WO-OP-055-01',
        operationCode: 'ELEC-INSTALL',
        status: 'complete',
        glAccountPresent: false, // Missing GL account - blocker!
        description: 'Electrical system installation',
        charges: [
          {
            id: 'WO-CHG-055-001',
            kind: 'labor',
            amount: 640.00,
            startDate: '2024-01-08',
            endDate: '2024-01-10',
            billed: false
          },
          {
            id: 'WO-CHG-055-002',
            kind: 'parts',
            amount: 1200.00,
            startDate: '2024-01-08',
            // Missing end date - blocker!
            billed: false
          }
        ]
      },
      {
        id: 'WO-OP-055-02',
        operationCode: 'ELEC-TEST',
        status: 'complete',
        glAccountPresent: true,
        description: 'Electrical system testing',
        charges: [
          {
            id: 'WO-CHG-055-003',
            kind: 'labor',
            amount: 1300.00,
            startDate: '2024-01-10',
            // Missing end date - blocker!
            billed: false
          }
        ]
      }
    ],
    invoices: []
  },

  // S5: Cannot close work order - unbilled operations
  {
    id: 'WO-2024-103',
    customerId: 'CUST-678',
    customerName: 'Pacific Marine Co',
    boatId: 'BOAT-890',
    boatName: 'Ocean Star',
    status: 'complete',
    type: 'retail',
    createdAt: '2024-01-12T11:00:00Z',
    operations: [
      {
        id: 'WO-OP-103-01',
        operationCode: 'PROP-REPLACE',
        status: 'complete',
        glAccountPresent: true,
        description: 'Propeller replacement',
        charges: [
          {
            id: 'WO-CHG-103-001',
            kind: 'labor',
            amount: 320.00,
            startDate: '2024-01-12',
            endDate: '2024-01-13',
            billed: false
          },
          {
            id: 'WO-CHG-103-002',
            kind: 'parts',
            amount: 600.00,
            startDate: '2024-01-12',
            endDate: '2024-01-13',
            billed: false
          }
        ]
      }
    ],
    invoices: []
  },

  // Additional WO for dashboard variety
  {
    id: 'WO-2024-001',
    customerId: 'CUST-111',
    customerName: 'Bay Area Boats',
    boatId: 'BOAT-111',
    boatName: 'Mystic Dawn',
    status: 'open',
    type: 'retail',
    createdAt: '2024-01-01T08:00:00Z',
    operations: [
      {
        id: 'WO-OP-001-01',
        operationCode: 'MAINT-ROUTINE',
        status: 'open',
        glAccountPresent: true,
        description: 'Routine maintenance',
        charges: [
          {
            id: 'WO-CHG-001-001',
            kind: 'labor',
            amount: 150.00,
            startDate: '2024-01-01',
            billed: false
          }
        ]
      }
    ],
    invoices: []
  }
];

export const scenarioMetadata = {
  'approved_estimate_no_work_order': {
    title: 'Approved Estimate Without Work Order',
    description: 'Customer approved $4,250 estimate but work order was never created',
    estimateId: 'EST-2024-001',
    workOrderId: null,
  },
  'completed_work_order_not_billed': {
    title: 'Completed Work Not Billed',
    description: 'Work order complete with $1,275 in unbilled charges',
    estimateId: null,
    workOrderId: 'WO-2024-042',
  },
  'progress_billing_remaining_unbilled_charges': {
    title: 'Progress Billing Incomplete',
    description: 'Work order has 1 prior invoice but $850 remains unbilled',
    estimateId: null,
    workOrderId: 'WO-2024-078',
  },
  'billing_blocked_missing_required_fields': {
    title: 'Billing Blocked by Missing Data',
    description: 'Cannot bill $3,140 due to missing GL account and dates',
    estimateId: null,
    workOrderId: 'WO-2024-055',
  },
  'cannot_close_work_order_unbilled_operations': {
    title: 'Cannot Close Work Order',
    description: 'Trying to close WO but operations have $920 unbilled',
    estimateId: null,
    workOrderId: 'WO-2024-103',
  },
};
