import { useParams } from 'react-router-dom';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, AlertTriangle } from 'lucide-react';
import { api } from '../api/endpoints';
import { formatCurrency, formatDate } from '../lib/utils';
import Badge from '../components/Badge';
import OpsIntelPanel from '../components/OpsIntelPanel';

export default function WorkOrderDetail() {
  const { woId } = useParams<{ woId: string }>();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'overview' | 'operations' | 'billing'>('overview');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['work-order', woId],
    queryFn: () => api.getWorkOrder(woId!),
    enabled: !!woId,
  });

  const generateInvoiceMutation = useMutation({
    mutationFn: () => api.demoGenerateInvoice(woId!),
    onSuccess: (data) => {
      queryClient.setQueryData(['work-order', woId], data);
    },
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
          <p className="text-red-800">Failed to load work order. Please check backend connection.</p>
        </div>
      </div>
    );
  }

  const { workOrder, issues, nudges } = data;
  const highSeverityNudges = nudges.filter((n) => n.severity === 'high');

  const totalCharges = workOrder.operations
    .flatMap((op) => op.charges)
    .reduce((sum, c) => sum + c.amount, 0);

  const unbilledCharges = workOrder.operations
    .flatMap((op) => op.charges)
    .filter((c) => !c.billed);

  const totalUnbilled = unbilledCharges.reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="flex h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="p-6">
          {/* Header Card */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-2xl font-bold mb-2">Work Order {workOrder.id}</h1>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>
                    Customer: <span className="font-medium">{workOrder.customerName}</span>
                  </span>
                  <span>•</span>
                  <span>
                    Boat: <span className="font-medium">{workOrder.boatName}</span>
                  </span>
                  <span>•</span>
                  <span>Created: {formatDate(workOrder.createdAt)}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge status={workOrder.status}>{workOrder.status.toUpperCase()}</Badge>
                <Badge>{workOrder.type.toUpperCase()}</Badge>
              </div>
            </div>

            {highSeverityNudges.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-900 mb-1">
                    {highSeverityNudges.length} High Priority Nudge(s)
                  </h3>
                  <p className="text-sm text-red-800">{highSeverityNudges[0].shortTitle}</p>
                </div>
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="border-b border-gray-200">
              <nav className="flex gap-8 px-6">
                {(['overview', 'operations', 'billing'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`py-4 text-sm font-medium border-b-2 ${
                      activeTab === tab
                        ? 'border-primary text-primary'
                        : 'border-transparent text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </nav>
            </div>

            <div className="p-6">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-3 gap-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Total Charges</p>
                      <p className="text-2xl font-bold">{formatCurrency(totalCharges)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Unbilled</p>
                      <p className="text-2xl font-bold text-red-600">{formatCurrency(totalUnbilled)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Invoices</p>
                      <p className="text-2xl font-bold">{workOrder.invoices.length}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Operations Summary</h3>
                    <div className="space-y-2">
                      {workOrder.operations.map((op) => (
                        <div key={op.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-md">
                          <div>
                            <span className="font-medium text-sm">{op.operationCode}</span>
                            <p className="text-xs text-gray-600">{op.description}</p>
                          </div>
                          <Badge status={op.status}>{op.status.toUpperCase()}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'operations' && (
                <div>
                  <h3 className="font-semibold mb-4">Operations</h3>
                  <div className="space-y-4">
                    {workOrder.operations.map((op) => {
                      const opTotal = op.charges.reduce((sum, c) => sum + c.amount, 0);
                      return (
                        <div key={op.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h4 className="font-medium">
                                {op.id} - {op.operationCode}
                              </h4>
                              <p className="text-sm text-gray-600">{op.description}</p>
                            </div>
                            <div className="flex gap-2">
                              <Badge status={op.status}>{op.status}</Badge>
                              {!op.glAccountPresent && <Badge severity="high">Missing GL</Badge>}
                            </div>
                          </div>
                          <div className="text-sm text-gray-600">
                            <div>Charges: {op.charges.length}</div>
                            <div>Total: {formatCurrency(opTotal)}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'billing' && (
                <div>
                  <h3 className="font-semibold mb-4">Charges</h3>

                  {issues.some((i) => i.issueId.includes('billing_blocked')) && (
                    <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4 flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                      <div>
                        <h4 className="font-semibold text-red-900">Billing Blocked</h4>
                        <p className="text-sm text-red-800">
                          Cannot generate invoice due to missing required fields. See Operational Intelligence panel for
                          details.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Charge ID</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Type</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Amount</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Start Date</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">End Date</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Billed?</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {workOrder.operations.flatMap((op) =>
                          op.charges.map((charge) => (
                            <tr key={charge.id} className={!charge.endDate && !charge.billed ? 'bg-red-50' : ''}>
                              <td className="px-4 py-2 text-sm">{charge.id}</td>
                              <td className="px-4 py-2 text-sm">{charge.kind}</td>
                              <td className="px-4 py-2 text-sm font-medium">{formatCurrency(charge.amount)}</td>
                              <td className="px-4 py-2 text-sm">{formatDate(charge.startDate)}</td>
                              <td className="px-4 py-2 text-sm">
                                {charge.endDate ? (
                                  formatDate(charge.endDate)
                                ) : (
                                  <span className="text-red-600 font-medium">Missing</span>
                                )}
                              </td>
                              <td className="px-4 py-2">
                                {charge.billed ? (
                                  <Badge status="complete">Billed</Badge>
                                ) : (
                                  <Badge severity="high">Unbilled</Badge>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {unbilledCharges.length > 0 && (
                    <div className="mt-4">
                      <button
                        onClick={() => generateInvoiceMutation.mutate()}
                        disabled={generateInvoiceMutation.isPending}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium disabled:opacity-50"
                      >
                        {generateInvoiceMutation.isPending ? 'Generating...' : 'Generate Invoice'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <OpsIntelPanel issues={issues} nudges={nudges} workOrderId={woId} />
    </div>
  );
}
