import { Pencil } from 'lucide-react';
import type { BudgetData } from '../types';
import { eur, pct } from '../lib/format';

export default function BudgetSummaryCard({ total, budget, onEdit, showUsagePercent = true }: {
  total: number;
  budget: BudgetData;
  onEdit: () => void;
  showUsagePercent?: boolean;
}) {
  const used = (total / budget.monthly) * 100;
  const remaining = budget.monthly - total;

  return (
    <section className="card mb-5 p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium">Monthly Budget</p>
          <p className="mt-1 text-3xl font-bold">{eur(budget.monthly)}</p>
        </div>
        <button className="btn-primary" onClick={onEdit}><Pencil size={14} /> Edit Budget</button>
      </div>
      <div className="mt-5 flex flex-wrap gap-x-16 gap-y-3">
        <div>
          <p className="flex items-center gap-2 text-sm"><span className="h-2 w-2 rounded-full bg-brand" />Spent</p>
          <p className="text-xl font-bold">{eur(total)}</p>
        </div>
        <div>
          <p className="flex items-center gap-2 text-sm"><span className="h-2 w-2 rounded-full bg-success" />Remaining</p>
          <p className={`text-xl font-bold ${remaining >= 0 ? 'text-success' : 'text-danger'}`}>{eur(remaining)}</p>
        </div>
      </div>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-brand-50">
        <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, used)}%` }} />
      </div>
      {showUsagePercent && <p className="mt-2 text-xs text-muted">{pct(used)} of budget used</p>}
    </section>
  );
}
