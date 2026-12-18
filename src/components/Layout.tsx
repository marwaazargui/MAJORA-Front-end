import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useExpenses } from '../context/ExpenseContext';

export default function Layout() {
  const { loading, error } = useExpenses();
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="min-w-0 flex-1 p-5 lg:p-8">
        {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-danger">{error}</p>}
        {loading && !error && <p role="status" className="mb-4 text-sm text-muted">Loading data…</p>}
        <Outlet />
      </main>
    </div>
  );
}
