import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { api } from '../api/endpoints';
import { formatCurrency, formatDate } from '../lib/utils';
import Badge from '../components/Badge';

export default function WorkOrdersList() {
  const { data, isLoading, isError } = useQuery({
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

  if (isError || !data) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-800">Failed to load work orders. Please check backend connection.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Work Orders</h1>

      <div className="bg-white rounded-lg border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">WO ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Boat</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unbilled Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Invoiced</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Alerts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.items.map((wo) => (
                <tr key={wo.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <Link to={`/work-orders/${wo.id}`} className="text-blue-600 hover:text-blue-800 font-medium">
                      {wo.id}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-sm">{wo.customer}</td>
                  <td className="px-6 py-4 text-sm">{wo.boat}</td>
                  <td className="px-6 py-4">
                    <Badge status={wo.status}>{wo.status.toUpperCase()}</Badge>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    {wo.unbilledAmount > 0 ? (
                      <span className="font-medium text-red-600">{formatCurrency(wo.unbilledAmount)}</span>
                    ) : (
                      <span className="text-gray-400">$0.00</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {wo.lastInvoicedAt ? formatDate(wo.lastInvoicedAt) : 'Never'}
                  </td>
                  <td className="px-6 py-4">
                    {wo.alertsCount > 0 ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        {wo.alertsCount}
                      </span>
                    ) : (
                      <span className="text-gray-400 text-sm">None</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
