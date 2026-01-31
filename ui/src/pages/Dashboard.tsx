import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, DollarSign, FileText, Clipboard, Loader2 } from 'lucide-react';
import { api } from '../api/endpoints';
import { formatCurrency } from '../lib/utils';
import Badge from '../components/Badge';

export default function Dashboard() {
  const { data: summary, isLoading, isError } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: api.getDashboardSummary,
  });

  const { data: workOrdersData } = useQuery({
    queryKey: ['work-orders'],
    queryFn: api.listWorkOrders,
  });

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (isError || !summary) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-800">Failed to load dashboard. Please check backend connection.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Open Work Orders</p>
              <p className="text-3xl font-bold mt-2">{summary.kpis.openWorkOrders}</p>
            </div>
            <Clipboard className="w-12 h-12 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Unbilled Today</p>
              <p className="text-3xl font-bold mt-2">{formatCurrency(summary.kpis.unbilledToday)}</p>
            </div>
            <DollarSign className="w-12 h-12 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Billing Blockers</p>
              <p className="text-3xl font-bold mt-2">{summary.kpis.billingBlockers}</p>
            </div>
            <AlertTriangle className="w-12 h-12 text-red-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Approved Est w/o WO</p>
              <p className="text-3xl font-bold mt-2">{summary.kpis.approvedEstimatesNoWO}</p>
            </div>
            <FileText className="w-12 h-12 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Operational Intelligence Alerts Table */}
      <div className="bg-white rounded-lg border border-gray-200 mb-8">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">Operational Intelligence Alerts</h2>
          <p className="text-sm text-gray-600">Top issues across all work orders and estimates</p>
        </div>

        {summary.topAlerts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Severity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Issue</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {summary.topAlerts.map((alert) => (
                  <tr key={alert.itemId} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <Badge severity={alert.severity}>{alert.severity.toUpperCase()}</Badge>
                    </td>
                    <td className="px-6 py-4 text-sm">{alert.title}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {alert.itemType === 'estimate' ? 'Estimate' : 'Work Order'}
                    </td>
                    <td className="px-6 py-4">
                      <Link to={alert.route} className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-8 text-center text-gray-500">
            No alerts at this time
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="font-semibold mb-4">Sample Work Orders</h3>
          <div className="space-y-2">
            {workOrdersData?.items.slice(0, 3).map(wo => (
              <Link
                key={wo.id}
                to={`/work-orders/${wo.id}`}
                className="block p-3 hover:bg-gray-50 rounded-md border border-gray-200"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-medium text-sm">{wo.id}</div>
                    <div className="text-xs text-gray-600">{wo.customer}</div>
                  </div>
                  <Badge status={wo.status}>{wo.status.toUpperCase()}</Badge>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="font-semibold mb-4">Quick Actions</h3>
          <div className="space-y-2">
            <Link
              to="/reports/daily"
              className="block p-3 hover:bg-gray-50 rounded-md border border-gray-200 text-sm"
            >
              View Daily Report
            </Link>
            <Link
              to="/work-orders"
              className="block p-3 hover:bg-gray-50 rounded-md border border-gray-200 text-sm"
            >
              All Work Orders
            </Link>
            <Link
              to="/estimates"
              className="block p-3 hover:bg-gray-50 rounded-md border border-gray-200 text-sm"
            >
              All Estimates
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
