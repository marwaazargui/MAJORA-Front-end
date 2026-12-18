import { Receipt, Target, TrendingDown, Wallet } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import DonutChart from '../components/DonutChart';
import CategoryLegend from '../components/CategoryLegend';
import BarChart from '../components/BarChart';
import { useExpenses } from '../context/ExpenseContext';
import { useTrend } from '../lib/useTrend';
import { eur } from '../lib/format';

export default function Dashboard() {
  const { total, monthTx, byCategory, budget, dashboard } = useExpenses();
  const trend = useTrend();
  const monthlyBudget = dashboard?.monthlyBudget ?? budget.monthly;
  const dashboardTotalsMatch = dashboard?.totalExpenses === total;
  const remaining = dashboardTotalsMatch ? dashboard.remaining : monthlyBudget - total;
  const budgetStatus = dashboardTotalsMatch
    ? dashboard.budgetStatus
    : remaining < 0 ? 'Budget exceeded!' : 'Under control';
  const statusClass = budgetStatus.toLowerCase().includes('exceed') ? 'text-danger' : 'text-success';

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Overview of your expenses" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Wallet size={18} />} tint="bg-brand-50 text-brand" label="Total Expenses" value={eur(total)} />
        <StatCard icon={<Target size={18} />} tint="bg-brand-50 text-brand" label="Monthly Budget" value={eur(monthlyBudget)} />
        <StatCard icon={<TrendingDown size={18} />} tint="bg-green-50 text-success" label="Remaining" value={eur(remaining)}
          valueClass={remaining >= 0 ? 'text-success' : 'text-danger'}
          footer={dashboard && <p className={`mt-2 text-xs font-medium ${statusClass}`}>{budgetStatus}</p>} />
        <StatCard icon={<Receipt size={18} />} tint="bg-brand-50 text-brand" label="Transactions"
          value={String(dashboardTotalsMatch ? dashboard.transactionCount : monthTx.length)} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.25fr_1fr]">
        <section className="card p-6">
          <h2 className="mb-5 text-base font-bold">Spending by Category</h2>
          {byCategory.length ? (
            <div className="flex flex-wrap items-center gap-6">
              <DonutChart data={byCategory} total={total} />
              <CategoryLegend data={byCategory} showPercent={false} />
            </div>
          ) : (
            <p className="text-sm text-muted">
              {total > 0 ? 'Category details are unavailable for this month.' : 'No category spending for this month.'}
            </p>
          )}
        </section>
        <section className="card p-6">
          <h2 className="mb-5 text-base font-bold">Monthly Spending Trend</h2>
          <BarChart step={300} data={trend.map((t) => ({ label: t.label, value: t.value, color: t.color }))} />
        </section>
      </div>
    </>
  );
}
