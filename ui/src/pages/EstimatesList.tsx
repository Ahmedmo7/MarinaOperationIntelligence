import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { api } from '../api/endpoints';
import { formatCurrency, formatDate } from '../lib/utils';
import Badge from '../components/Badge';

export default function EstimatesList() {
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['estimates'],
    queryFn: api.listEstimates,
  });

  const createWOMutation = useMutation({
    mutationFn: (estimateId: string) => api.demoCreateWorkOrder(estimateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['estimates'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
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
          <p className="text-red-800">Failed to load estimates. Please check backend connection.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Estimates</h1>

      <div className="bg-white rounded-lg border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estimate ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Boat</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Approved Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Has WO?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.items.map((estimate) => (
                <tr key={estimate.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-blue-600">{estimate.id}</td>
                  <td className="px-6 py-4 text-sm">{estimate.customer}</td>
                  <td className="px-6 py-4 text-sm">{estimate.boat}</td>
                  <td className="px-6 py-4">
                    <Badge status={estimate.status}>{estimate.status.toUpperCase()}</Badge>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    {estimate.approvedAt ? formatDate(estimate.approvedAt) : '-'}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium">{formatCurrency(estimate.totalAmount)}</td>
                  <td className="px-6 py-4">
                    {estimate.hasWorkOrder ? (
                      <Badge status="complete">Yes</Badge>
                    ) : estimate.status === 'approved' ? (
                      <div className="flex items-center gap-2">
                        <Badge severity="high">No</Badge>
                        <button
                          onClick={() => createWOMutation.mutate(estimate.id)}
                          disabled={createWOMutation.isPending}
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium disabled:opacity-50"
                        >
                          {createWOMutation.isPending ? 'Creating...' : 'Create WO'}
                        </button>
                      </div>
                    ) : (
                      <span className="text-gray-400 text-sm">N/A</span>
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
