import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { initialBudget } from '../data';
import {
  createExpense,
  deleteExpense,
  getAnalyticsCategories,
  getBudget,
  getCategories,
  getDashboard,
  getExpenses,
  updateBudget,
  updateExpense,
} from '../lib/api';
import type { ApiAnalyticsCategory, ApiAnalyticsResponse } from '../lib/api';
import type { BudgetData, Category, CategoryTotal, DashboardData, Transaction } from '../types';

interface Ctx {
  month: string;
  setMonth: (month: string) => void;
  transactions: Transaction[];
  monthTx: Transaction[];
  total: number;
  byCategory: CategoryTotal[];
  categories: Category[];
  budget: BudgetData;
  dashboard: DashboardData | null;
  loading: boolean;
  categoriesLoading: boolean;
  error: string | null;
  setBudget: (budget: BudgetData) => Promise<void>;
  addTx: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
  updateTx: (transaction: Transaction) => Promise<void>;
  deleteTx: (id: string | number) => Promise<void>;
}

interface MonthData {
  transactions: Transaction[];
  total: number;
  categoryDetails: ApiAnalyticsCategory[];
  dashboard: DashboardData | null;
}

const ExpenseContext = createContext<Ctx | null>(null);

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'An unexpected API error occurred.';
}

function totalOfCategories(categories: ApiAnalyticsCategory[]) {
  return categories.reduce((total, category) => total + category.amount, 0);
}

function aggregateCategoryAmounts(transactions: Transaction[]): ApiAnalyticsCategory[] {
  const totals = new Map<string, number>();
  transactions.forEach((transaction) => {
    totals.set(transaction.category, (totals.get(transaction.category) ?? 0) + transaction.amount);
  });
  return Array.from(totals, ([category, amount]) => ({ category, amount }));
}

function totalsMatch(left: number, right: number) {
  return Math.abs(left - right) < 0.01;
}

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budget, setBudgetState] = useState<BudgetData>(initialBudget);
  const [monthData, setMonthData] = useState<MonthData | null>(null);
  const [month, setMonth] = useState('2026-11');
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingMonth, setLoadingMonth] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [budgetError, setBudgetError] = useState<string | null>(null);
  const [monthError, setMonthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const categoriesRequest = getCategories()
      .then((loadedCategories) => {
        if (active) {
          setCategories(loadedCategories);
          setCategoriesError(null);
        }
      })
      .catch((reason: unknown) => {
        if (active) setCategoriesError(`Unable to load categories: ${errorMessage(reason)}`);
      })
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });
    const budgetRequest = getBudget()
      .then((monthlyAmount) => {
        if (active) {
          setBudgetState((current) => ({ ...current, monthly: monthlyAmount }));
          setBudgetError(null);
        }
      })
      .catch((reason: unknown) => {
        if (active) setBudgetError(`Unable to load budget: ${errorMessage(reason)}`);
      });
    Promise.all([categoriesRequest, budgetRequest]).finally(() => {
      if (active) setLoadingInitial(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingMonth(true);
    setMonthError(null);
    setMonthData(null);
    setTransactions([]);

    Promise.allSettled([
      getExpenses(month),
      getDashboard(month),
      getAnalyticsCategories(month),
    ]).then(([expensesResult, dashboardResult, analyticsResult]) => {
      if (!active) return;
      const failures: string[] = [];
      const expenses = expensesResult.status === 'fulfilled'
        ? expensesResult.value.filter((transaction) => transaction.date.startsWith(month))
        : [];
      const dashboard = dashboardResult.status === 'fulfilled' ? dashboardResult.value : null;
      const analytics = analyticsResult.status === 'fulfilled' ? analyticsResult.value : null;

      if (expensesResult.status === 'rejected') failures.push(`expenses: ${errorMessage(expensesResult.reason)}`);
      if (dashboardResult.status === 'rejected') failures.push(`dashboard: ${errorMessage(dashboardResult.reason)}`);
      if (analyticsResult.status === 'rejected') failures.push(`analytics: ${errorMessage(analyticsResult.reason)}`);
      setMonthError(failures.length ? `Unable to load ${month} ${failures.join('; ')}.` : null);

      const expenseTotal = expenses.reduce((sum, transaction) => sum + transaction.amount, 0);
      const analyticsCategories = analytics?.categories ?? [];
      const analyticsCategoryTotal = totalOfCategories(analyticsCategories);
      const dashboardTotal = dashboard?.totalExpenses ?? 0;
      const total = expensesResult.status === 'fulfilled'
        ? expenseTotal
        : analytics?.total ?? dashboardTotal;

      let categoryDetails: ApiAnalyticsCategory[];
      if (expensesResult.status === 'fulfilled' && expenses.length) {
        categoryDetails = analyticsCategories.length && totalsMatch(analyticsCategoryTotal, expenseTotal)
          ? analyticsCategories
          : aggregateCategoryAmounts(expenses);
      } else if (analyticsCategories.length && totalsMatch(analyticsCategoryTotal, total)) {
        categoryDetails = analyticsCategories;
      } else if (dashboard?.categorySpending?.length
        && totalsMatch(
          totalOfCategories(dashboard.categorySpending.map((item) => ({
            category: item.category,
            amount: item.amount,
          }))),
          total,
        )) {
        categoryDetails = dashboard.categorySpending;
      } else {
        categoryDetails = aggregateCategoryAmounts(expenses);
      }

      const orderedExpenses = [...expenses].sort(
        (a, b) => b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id)),
      );
      setTransactions(orderedExpenses);
      setMonthData({ transactions: orderedExpenses, total, categoryDetails, dashboard });
    }).finally(() => {
      if (active) setLoadingMonth(false);
    });
    return () => { active = false; };
  }, [month, refreshVersion]);

  const total = monthData?.total ?? 0;
  const byCategory = useMemo(
    () => (monthData?.categoryDetails ?? []).map((entry) => ({
      name: entry.category,
      amount: entry.amount,
      pct: total ? (entry.amount / total) * 100 : 0,
      color: entry.color
        || categories.find((category) => category.id === entry.categoryId || category.name === entry.category)?.color
        || 'currentColor',
    })),
    [categories, monthData, total],
  );

  function categoryIdFor(name: string) {
    const category = categories.find((item) => item.name === name);
    if (!category || category.id === undefined) {
      throw new Error(`The category "${name}" is not available from the API.`);
    }
    return category.id;
  }

  function refreshCurrentMonth() {
    setRefreshVersion((version) => version + 1);
  }

  async function setBudget(budgetData: BudgetData) {
    await updateBudget(budgetData.monthly);
    setBudgetState(budgetData);
    refreshCurrentMonth();
  }

  async function addTx(transaction: Omit<Transaction, 'id'>) {
    await createExpense({ ...transaction, category_id: categoryIdFor(transaction.category) });
    const transactionMonth = transaction.date.slice(0, 7);
    if (transactionMonth === month) refreshCurrentMonth();
    else setMonth(transactionMonth);
  }

  async function updateTx(transaction: Transaction) {
    await updateExpense(transaction.id, { ...transaction, category_id: categoryIdFor(transaction.category) });
    const transactionMonth = transaction.date.slice(0, 7);
    if (transactionMonth === month) refreshCurrentMonth();
    else setMonth(transactionMonth);
  }

  async function deleteTx(id: string | number) {
    await deleteExpense(id);
    refreshCurrentMonth();
  }

  const value: Ctx = {
    month,
    setMonth,
    transactions,
    monthTx: monthData?.transactions ?? [],
    total,
    byCategory,
    categories,
    budget,
    dashboard: monthData?.dashboard ?? null,
    loading: loadingInitial || loadingMonth,
    categoriesLoading,
    error: [categoriesError, budgetError, monthError].filter(Boolean).join(' ') || null,
    setBudget,
    addTx,
    updateTx,
    deleteTx,
  };
  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error('useExpenses must be used inside ExpenseProvider');
  return ctx;
}
