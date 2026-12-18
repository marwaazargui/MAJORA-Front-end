export type CategoryName = string;

export interface Category { id?: number; name: CategoryName; color: string; tint: string; text: string }
export interface Transaction { id: string | number; date: string; description: string; category: CategoryName; categoryId?: number; amount: number }
export interface BudgetData { monthly: number; categories: Record<CategoryName, number> }
export interface TrendPoint { month: string; total: number }
export interface CategoryTotal { name: CategoryName; amount: number; pct: number; color: string }

export interface DashboardData {
  month: string;
  totalExpenses: number;
  monthlyBudget: number;
  remaining: number;
  transactionCount: number;
  budgetStatus: string;
  categorySpending?: { category: string; amount: number }[];
  monthlyTrend: { month: string; amount: number }[];
}
