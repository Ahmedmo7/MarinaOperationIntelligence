import { Calendar, User, AlertCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { formatDate } from '../lib/utils';
import { api } from '../api/endpoints';

export default function Header() {
  const today = new Date().toISOString();

  const { isError } = useQuery({
    queryKey: ['health'],
    queryFn: api.checkHealth,
    refetchInterval: 30000,
    retry: false,
  });

  return (
    <>
      {isError && (
        <div className="bg-red-600 text-white px-6 py-2 flex items-center gap-2 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>Backend unavailable. Please ensure the API server is running at http://localhost:8000</span>
        </div>
      )}
      <header className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Harbor Marina</h2>
            <p className="text-sm text-gray-500">San Francisco, CA • Demo Mode</p>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(today)}</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600">
              <User className="w-4 h-4" />
              <span>Demo User</span>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
