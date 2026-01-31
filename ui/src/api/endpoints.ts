import { apiClient } from './client';
import type {
  DashboardSummary,
  WorkOrdersResponse,
  WorkOrderDetail,
  EstimatesResponse,
  DailyReportResponse,
} from './types';

export const api = {
  // Dashboard
  getDashboardSummary: () =>
    apiClient.get<DashboardSummary>('/api/demo/summary'),

  // Work Orders
  listWorkOrders: () =>
    apiClient.get<WorkOrdersResponse>('/api/work-orders'),

  getWorkOrder: (woId: string) =>
    apiClient.get<WorkOrderDetail>(`/api/work-orders/${woId}`),

  demoGenerateInvoice: (woId: string) =>
    apiClient.post<WorkOrderDetail>(`/api/work-orders/${woId}/demo-generate-invoice`),

  // Estimates
  listEstimates: () =>
    apiClient.get<EstimatesResponse>('/api/estimates'),

  demoCreateWorkOrder: (estimateId: string) =>
    apiClient.post<{ ok: boolean; workOrderId: string }>(`/api/estimates/${estimateId}/demo-create-work-order`),

  // Daily Report
  getDailyReport: () =>
    apiClient.get<DailyReportResponse>('/api/demo/daily-report'),

  // Nudges
  dismissNudge: (nudgeId: string) =>
    apiClient.post<{ ok: boolean }>(`/api/nudges/${nudgeId}/dismiss`),

  snoozeNudge: (nudgeId: string) =>
    apiClient.post<{ ok: boolean }>(`/api/nudges/${nudgeId}/snooze`),

  // Health check
  checkHealth: async () => {
    try {
      await apiClient.get('/api/demo/summary');
      return true;
    } catch {
      return false;
    }
  },
};
