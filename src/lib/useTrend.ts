import { useExpenses } from '../context/ExpenseContext';

export function useTrend() {
  const { dashboard } = useExpenses();
  if (!dashboard) return [];
  return dashboard.monthlyTrend.map((point, index) => ({
    month: point.month,
    label: point.month,
    value: point.amount,
    color: index === dashboard.monthlyTrend.length - 1 ? '#6D3BE6' : '#DDD2FB',
  }));
}
