export interface KPIs {
  openWorkOrders: number;
  unbilledToday: number;
  billingBlockers: number;
  approvedEstimatesNoWO: number;
}

export interface TopAlert {
  itemType: string;
  itemId: string;
  severity: 'high' | 'medium' | 'low';
  title: string;
  route: string;
}

export interface DashboardSummary {
  kpis: KPIs;
  topAlerts: TopAlert[];
}

export interface WorkOrderListItem {
  id: string;
  customer: string;
  boat: string;
  status: string;
  type: string;
  unbilledAmount: number;
  alertsCount: number;
  lastInvoicedAt: string | null;
}

export interface WorkOrdersResponse {
  items: WorkOrderListItem[];
}

export interface Nudge {
  id: string;
  itemType: string;
  itemId: string;
  severity: 'high' | 'medium' | 'low';
  shortTitle: string;
  message: string;
  whyItMatters: string;
  suggestedPath: string;
  primaryAction: {
    label: string;
    route: string;
  };
  evidence: string[];
  dismissable: boolean;
  snoozable: boolean;
  howToFix: string[];
  documentationUrl: string;
}

export interface Issue {
  issueId: string;
  title: string;
  severity: 'high' | 'medium' | 'low';
  evidence: string[];
  dockmasterPath: string;
  recommendedAction: string;
  what: string;
  whyItMatters: string;
  nextSteps: string[];
}

export interface WorkOrderDetail {
  workOrder: {
    id: string;
    customer: string;
    customerName: string;
    boat: string;
    boatName: string;
    status: string;
    type: string;
    createdAt: string;
    sourceEstimateId?: string;
    operations: Operation[];
    invoices: Invoice[];
  };
  issues: Issue[];
  nudges: Nudge[];
  activity?: ActivityLogEntry[];
}

export interface Operation {
  id: string;
  operationCode: string;
  status: string;
  glAccountPresent: boolean;
  description?: string;
  charges: Charge[];
}

export interface Charge {
  id: string;
  kind: string;
  amount: number;
  startDate: string;
  endDate?: string;
  billed: boolean;
}

export interface Invoice {
  id: string;
  createdAt: string;
  chargeIds: string[];
  total: number;
}

export interface ActivityLogEntry {
  timestamp: string;
  message: string;
}

export interface EstimateListItem {
  id: string;
  customer: string;
  boat: string;
  status: string;
  approvedAt: string | null;
  totalAmount: number;
  hasWorkOrder: boolean;
  alertsCount: number;
}

export interface EstimatesResponse {
  items: EstimateListItem[];
}

export interface DailyReportRow {
  id: string;
  customer: string;
  boat?: string;
  status?: string;
  amount?: number;
  unbilled?: number;
  invoiceCount?: number;
  severity?: string;
  title?: string;
  route?: string;
}

export interface DailyReportResponse {
  date: string;
  summary: string;
  revenueAtRisk: DailyReportRow[];
  billingBlockers: DailyReportRow[];
  completedNotBilled: DailyReportRow[];
  progressBillingFollowups: DailyReportRow[];
  followUps: Nudge[];
}

export interface ApiError {
  message: string;
  status?: number;
}
