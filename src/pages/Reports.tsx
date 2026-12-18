import { useEffect, useState } from 'react';
import { FileText, Download, Printer, BarChart3 } from 'lucide-react';
import PageHeader, { MonthSelect } from '../components/PageHeader';
import { getDashboard, getExpenses } from '../lib/api';
import { eur, monthLabel } from '../lib/format';
import type { DashboardData } from '../types';

export default function Reports() {
  const [month, setMonth] = useState('2026-11');
  const [appliedMonth, setAppliedMonth] = useState(month);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [report, setReport] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setReport(null);
    Promise.all([getDashboard(appliedMonth), getExpenses(appliedMonth)])
      .then(([dashboard, allTransactions]) => {
        const transactions = allTransactions.filter((transaction) => transaction.date.startsWith(appliedMonth));
        const expensesTotal = transactions.reduce((sum, transaction) => sum + transaction.amount, 0);
        const totalExpenses = expensesTotal || dashboard.totalExpenses;
        const dashboardMatchesExpenses = Math.abs(dashboard.totalExpenses - totalExpenses) < 0.01;
        const remaining = dashboardMatchesExpenses
          ? dashboard.remaining
          : dashboard.monthlyBudget - totalExpenses;
        const data = {
          ...dashboard,
          totalExpenses,
          remaining,
          transactionCount: transactions.length || dashboard.transactionCount,
          budgetStatus: dashboardMatchesExpenses
            ? dashboard.budgetStatus
            : remaining < 0 ? 'Budget exceeded!' : 'Under control',
        };
        if (active) setReport(data);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Unable to load the report.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [appliedMonth, refreshVersion]);

  async function exportCsv() {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [['Date', 'Description', 'Category', 'Amount (EUR)'].map(esc).join(',')];
    try {
      const transactions = await getExpenses(appliedMonth);
      transactions.forEach((t) => lines.push([t.date, t.description, t.category, t.amount.toFixed(2)].map(esc).join(',')));
      const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `expenses-${appliedMonth}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to export the report.');
    }
  }

  const statusClass = report?.budgetStatus.toLowerCase().includes('exceed') ? 'text-danger' : 'text-success';
  const rows: [string, string, string?][] = report ? [
    ['Total Expenses', eur(report.totalExpenses)],
    ['Monthly Budget', eur(report.monthlyBudget)],
    ['Remaining', eur(report.remaining), report.remaining >= 0 ? 'text-success' : 'text-danger'],
    ['Status', report.budgetStatus, statusClass],
    ['Number of Transactions', String(report.transactionCount)],
  ] : [];

  return (
    <>
      <PageHeader title="Reports" subtitle="Generate and export expense reports" showMonth={false} />
      <section className="card no-print mb-5 flex flex-wrap items-end gap-4 p-5">
        <div>
          <label className="mb-1.5 block text-sm font-semibold">Report Type</label>
          <p className="w-56 py-2.5 text-sm">Monthly Summary</p>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold">Month</label>
          <MonthSelect value={month} onChange={setMonth} />
        </div>
        <button className="btn-primary" onClick={() => month === appliedMonth ? setRefreshVersion((version) => version + 1) : setAppliedMonth(month)}>
          <BarChart3 size={16} /> {loading ? 'Loading…' : 'Generate'}
        </button>
      </section>

      <section className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Monthly Summary – {monthLabel(appliedMonth)}</h2>
          <FileText className="text-brand" size={20} />
        </div>

        {error && <p role="alert" className="mb-4 text-sm text-danger">{error}</p>}
        {loading && <p role="status" className="py-4 text-sm text-muted">Loading report…</p>}
        {!loading && report && (
          <dl className="divide-y divide-line text-sm">
            {rows.map(([k, v, cls]) => (
              <div key={k} className="flex justify-between py-3.5">
                <dt>{k}</dt><dd className={`font-semibold ${cls ?? ''}`}>{v}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="no-print mt-6 flex flex-wrap gap-4">
          <button className="btn-outline flex-1" onClick={exportCsv}><Download size={16} /> Export to Excel (CSV)</button>
          <button className="btn-primary flex-1" onClick={() => window.print()}><Printer size={16} /> Print Report</button>
        </div>
      </section>
    </>
  );
}
