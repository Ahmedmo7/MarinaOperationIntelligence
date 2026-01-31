export interface Charge {
  id: string;
  kind: 'parts' | 'labor' | 'misc' | 'sublet';
  amount: number;
  startDate: string;
  endDate?: string;
  billed: boolean;
}

export interface Operation {
  id: string;
  operationCode: string;
  status: 'open' | 'complete' | 'closed';
  glAccountPresent: boolean;
  description?: string;
  charges: Charge[];
}

export interface Invoice {
  id: string;
  createdAt: string;
  chargeIds: string[];
  total: number;
}

export interface Estimate {
  id: string;
  customerId: string;
  customerName: string;
  boatId: string;
  boatName: string;
  status: 'draft' | 'approved' | 'rejected';
  approvedAt?: string;
  totalAmount: number;
  operations: Operation[];
}

export interface WorkOrder {
  id: string;
  sourceEstimateId?: string;
  customerId: string;
  customerName: string;
  boatId: string;
  boatName: string;
  status: 'open' | 'complete' | 'closed';
  type: 'retail' | 'internal' | 'warranty';
  createdAt: string;
  operations: Operation[];
  invoices: Invoice[];
}

export type Severity = 'high' | 'medium' | 'low';

export interface Issue {
  issueId: string;
  title: string;
  severity: Severity;
  evidence: string[];
  dockmasterPath: string;
  recommendedAction: string;
  what: string;
  whyItMatters: string;
  nextSteps: string[];
}

export interface ActivityLogEntry {
  timestamp: string;
  message: string;
}
