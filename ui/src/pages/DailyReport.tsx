import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Loader2, ExternalLink } from 'lucide-react';
import { api } from '../api/endpoints';
import { formatCurrency } from '../lib/utils';
import Badge from '../components/Badge';

export default function DailyReport() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['daily-report'],
    queryFn: () => api.getDailyReport(),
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
          <p className="text-red-800">Failed to load daily report. Please check backend connection.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">Daily Report</h1>
        <p className="text-gray-600">Operational intelligence summary for {data.date}</p>
      </div>

      {/* AI-Generated Summary */}
      {data.summary && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-blue-900 mb-2">Daily Intelligence Summary</h3>
              <p className="text-sm text-blue-800 leading-relaxed whitespace-pre-wrap">{data.summary}</p>
            </div>
          </div>
        </div>
      )}

      {/* Revenue at Risk */}
      {data.revenueAtRisk.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">Revenue at Risk</h2>
            <p className="text-sm text-gray-600">Completed work with unbilled charges</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">WO ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unbilled Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.revenueAtRisk.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <Link to={row.route || `/work-orders/${row.id}`} className="text-blue-600 hover:text-blue-800 font-medium">
                        {row.id}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm">{row.customer}</td>
                    <td className="px-6 py-4">
                      {row.status && <Badge status={row.status}>{row.status}</Badge>}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-red-600">
                      {row.unbilled !== undefined ? formatCurrency(row.unbilled) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <Link to={row.route || `/work-orders/${row.id}`} className="text-sm text-blue-600 hover:text-blue-800">
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Billing Blockers */}
      {data.billingBlockers.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">Billing Blockers</h2>
            <p className="text-sm text-gray-600">Work orders that cannot be billed due to missing data</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Issue</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">WO ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Severity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.billingBlockers.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">{row.title}</td>
                    <td className="px-6 py-4">
                      <Link to={row.route || `/work-orders/${row.id}`} className="text-blue-600 hover:text-blue-800 font-medium">
                        {row.id}
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      {row.severity && <Badge severity={row.severity as any}>{row.severity.toUpperCase()}</Badge>}
                    </td>
                    <td className="px-6 py-4">
                      <Link to={row.route || `/work-orders/${row.id}`} className="text-sm text-blue-600 hover:text-blue-800">
                        Fix Issues
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Completed Work Not Billed */}
      {data.completedNotBilled.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">Completed Work Not Billed</h2>
            <p className="text-sm text-gray-600">Work orders ready for invoicing</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">WO ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unbilled</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.completedNotBilled.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <Link to={row.route || `/work-orders/${row.id}`} className="text-blue-600 hover:text-blue-800 font-medium">
                        {row.id}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm">{row.customer}</td>
                    <td className="px-6 py-4 text-sm font-medium">
                      {row.unbilled !== undefined ? formatCurrency(row.unbilled) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <Link to={row.route || `/work-orders/${row.id}`} className="text-sm text-blue-600 hover:text-blue-800">
                        Bill Now
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Progress Billing Follow-ups */}
      {data.progressBillingFollowups.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">Progress Billing Follow-ups</h2>
            <p className="text-sm text-gray-600">Work orders with remaining charges to bill</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">WO ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Previous Invoices</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Remaining</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.progressBillingFollowups.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <Link to={row.route || `/work-orders/${row.id}`} className="text-blue-600 hover:text-blue-800 font-medium">
                        {row.id}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm">{row.customer}</td>
                    <td className="px-6 py-4 text-sm">{row.invoiceCount || 0}</td>
                    <td className="px-6 py-4 text-sm font-medium">
                      {row.unbilled !== undefined ? formatCurrency(row.unbilled) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <Link to={row.route || `/work-orders/${row.id}`} className="text-sm text-blue-600 hover:text-blue-800">
                        Final Invoice
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Follow-ups (Nudges) */}
      {data.followUps.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">Action Items</h2>
            <p className="text-sm text-gray-600">Workflow items requiring attention</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Severity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Issue</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.followUps.map((nudge) => (
                  <tr key={nudge.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <Badge severity={nudge.severity}>{nudge.severity.toUpperCase()}</Badge>
                    </td>
                    <td className="px-6 py-4 text-sm">{nudge.shortTitle}</td>
                    <td className="px-6 py-4 text-sm">{nudge.itemId}</td>
                    <td className="px-6 py-4">
                      {nudge.primaryAction && (
                        <Link to={nudge.primaryAction.route} className="text-sm text-blue-600 hover:text-blue-800">
                          {nudge.primaryAction.label}
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Documentation & Resources */}
      <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <ExternalLink className="w-5 h-5 text-gray-600" />
          Documentation & Resources
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          Learn more about completing workflow actions in the system documentation:
        </p>
        <div className="grid grid-cols-2 gap-4">
          <a
            href="https://docs.example.com/service-management/work-orders/create-from-estimate"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-2 p-3 bg-white rounded border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <ExternalLink className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-medium text-gray-900">Create Work Orders</div>
              <div className="text-xs text-gray-600">Convert estimates to work orders</div>
            </div>
          </a>
          <a
            href="https://docs.example.com/billing/generate-invoices"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-2 p-3 bg-white rounded border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <ExternalLink className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-medium text-gray-900">Generate Invoices</div>
              <div className="text-xs text-gray-600">Bill charges and create invoices</div>
            </div>
          </a>
          <a
            href="https://docs.example.com/billing/billing-requirements"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-2 p-3 bg-white rounded border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <ExternalLink className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-medium text-gray-900">Billing Requirements</div>
              <div className="text-xs text-gray-600">Required fields and validation rules</div>
            </div>
          </a>
          <a
            href="https://docs.example.com/operations/close-operations"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-2 p-3 bg-white rounded border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <ExternalLink className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-medium text-gray-900">Close Operations</div>
              <div className="text-xs text-gray-600">Finalize and close work orders</div>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
