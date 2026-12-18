import type { BudgetData, Category, DashboardData, Transaction } from '../types';

const API_BASE_URL = '/api';

interface ApiCategory {
  id: number;
  name: string;
  color: string;
  tint: string;
  text_color: string;
}

interface ApiExpense {
  id: number | string;
  description: string;
  amount: number;
  category_name: string;
  category_id: number;
  date: string;
}

export interface ApiAnalyticsCategory {
  categoryId?: number;
  category: string;
  amount: number;
  color?: string;
  tint?: string;
  text_color?: string;
}

export interface ApiAnalyticsResponse {
  month: string;
  total: number;
  categories?: ApiAnalyticsCategory[];
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  error?: string;
  data?: T;
}

function responseMessage(payload: unknown) {
  if (!payload || typeof payload !== 'object') return undefined;
  const body = payload as ApiEnvelope<unknown>;
  return body.message || body.error;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, init);
  const text = await response.text();
  let payload: unknown;
  try {
    payload = text ? JSON.parse(text) : undefined;
  } catch {
    throw new Error(`The API returned invalid JSON for ${path}.`);
  }

  if (!response.ok) {
    throw new Error(responseMessage(payload) || `API request failed (${response.status}) for ${path}.`);
  }
  if (payload && typeof payload === 'object' && 'success' in payload && (payload as ApiEnvelope<unknown>).success === false) {
    throw new Error(responseMessage(payload) || `API request failed for ${path}.`);
  }
  return payload as T;
}

function monthQuery(month: string) {
  return `?${new URLSearchParams({ month })}`;
}

export async function getCategories(): Promise<Category[]> {
  const response = await request<{ categories: ApiCategory[] }>('/categories');
  return response.categories.map(({ id, name, color, tint, text_color }) => ({
    id,
    name,
    color,
    tint,
    text: text_color,
  }));
}

export async function getExpenses(month: string): Promise<Transaction[]> {
  const response = await request<{ expenses: ApiExpense[] }>(`/expenses${monthQuery(month)}`);
  return response.expenses.map(({ id, description, amount, category_name, category_id, date }) => ({
    id,
    description,
    amount,
    category: category_name,
    categoryId: category_id,
    date,
  }));
}

export async function getBudget(): Promise<number> {
  const response = await request<{ monthlyAmount: number }>('/budget');
  return response.monthlyAmount;
}

export function updateBudget(monthlyAmount: number) {
  return request<unknown>('/budget', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ monthlyAmount }),
  });
}

export async function getDashboard(month: string): Promise<DashboardData> {
  const response = await request<DashboardData>(`/dashboard${monthQuery(month)}`);
  if (response.month !== month) {
    throw new Error(`Dashboard API returned ${response.month} data for the ${month} filter.`);
  }
  return response;
}

export async function getAnalyticsCategories(month: string): Promise<ApiAnalyticsResponse> {
  const response = await request<ApiAnalyticsResponse>(`/analytics/categories${monthQuery(month)}`);
  if (response.month !== month) {
    throw new Error(`Analytics API returned ${response.month || 'no month'} data for the ${month} filter.`);
  }
  return response;
}

export function createExpense(expense: Omit<Transaction, 'id'> & { category_id: number }) {
  return request<unknown>('/expenses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      description: expense.description,
      amount: expense.amount,
      category_id: expense.category_id,
      date: expense.date,
    }),
  });
}

export function updateExpense(id: string | number, expense: Omit<Transaction, 'id'> & { category_id: number }) {
  return request<unknown>(`/expenses/${encodeURIComponent(String(id))}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      description: expense.description,
      amount: expense.amount,
      category_id: expense.category_id,
      date: expense.date,
    }),
  });
}

export function deleteExpense(id: string | number) {
  return request<unknown>(`/expenses/${encodeURIComponent(String(id))}`, { method: 'DELETE' });
}
