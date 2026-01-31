import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import WorkOrdersList from './pages/WorkOrdersList';
import WorkOrderDetail from './pages/WorkOrderDetail';
import EstimatesList from './pages/EstimatesList';
import DailyReport from './pages/DailyReport';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000, // 30 seconds
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="work-orders" element={<WorkOrdersList />} />
            <Route path="work-orders/:woId/*" element={<WorkOrderDetail />} />
            <Route path="estimates" element={<EstimatesList />} />
            <Route path="reports/daily" element={<DailyReport />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
