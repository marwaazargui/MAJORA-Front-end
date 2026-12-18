import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import BudgetSummaryCard from '../components/BudgetSummaryCard';
import BudgetModal from '../components/BudgetModal';
import DonutChart from '../components/DonutChart';
import CategoryLegend from '../components/CategoryLegend';
import BarChart from '../components/BarChart';
import { useExpenses } from '../context/ExpenseContext';

export default function Analytics() {
  const { total, byCategory, budget } = useExpenses();
  const [editing, setEditing] = useState(false);

  return (
    <>
      <PageHeader title="Analytics" subtitle="Insights into your spending" />
      <BudgetSummaryCard total={total} budget={budget} onEdit={() => setEditing(true)} showUsagePercent={false} />
      <div className="card overflow-hidden">
        {byCategory.length ? (
          <>
            <div className="flex flex-wrap items-center gap-8 p-6">
              <DonutChart data={byCategory} total={total} size={200} />
              <CategoryLegend data={byCategory} showPercent={false} />
            </div>
            <div className="border-t border-line p-6">
              <h2 className="mb-5 text-base font-bold">Category Comparison</h2>
              <BarChart step={100} data={byCategory.map((c) => ({ label: c.name, value: c.amount, color: c.color }))} />
            </div>
          </>
        ) : (
          <p className="p-6 text-sm text-muted">
            {total > 0 ? 'Category details are unavailable for this month.' : 'No category spending for this month.'}
          </p>
        )}
      </div>
      {editing && <BudgetModal onClose={() => setEditing(false)} />}
    </>
  );
}
