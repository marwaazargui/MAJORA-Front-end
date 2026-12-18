import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import BudgetSummaryCard from '../components/BudgetSummaryCard';
import BudgetModal from '../components/BudgetModal';
import { CategoryIcon } from '../components/CategoryIcon';
import { useExpenses } from '../context/ExpenseContext';
import { eur, pct } from '../lib/format';

export default function Budget() {
  const { total, budget, byCategory, categories } = useExpenses();
  const [editing, setEditing] = useState(false);

  return (
    <>
      <PageHeader title="Budget" subtitle="Set and track your monthly budget" />
      <BudgetSummaryCard total={total} budget={budget} onEdit={() => setEditing(true)} />

      <section className="card p-6">
        <h2 className="mb-5 text-base font-bold">Category Budgets</h2>
        <ul className="space-y-5">
          {categories.map((c) => {
            const spent = byCategory.find((b) => b.name === c.name)?.amount ?? 0;
            const limit = budget.categories[c.name] ?? 0;
            const p = limit ? (spent / limit) * 100 : 0;
            return (
              <li key={c.name} className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <CategoryIcon name={c.name} />
                <span className="w-28 text-sm font-medium">{c.name}</span>
                <span className="w-24 text-sm">{eur(limit)}</span>
                <div className="min-w-[180px] flex-1">
                  <div className="mb-1 flex justify-between text-xs font-medium">
                    <span>{eur(spent)}</span>
                    <span className={p > 100 ? 'text-danger' : ''}>{pct(p)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-brand-50">
                    <div className="h-full rounded-full" style={{ width: `${Math.min(100, p)}%`, background: p > 100 ? '#E5484D' : c.color }} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      {editing && <BudgetModal onClose={() => setEditing(false)} />}
    </>
  );
}
