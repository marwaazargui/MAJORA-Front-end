# Expense Tracker – Frontend

React + TypeScript + Vite + Tailwind CSS.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Structure
- `src/data/budget.json` – initial category budget allocations.
- `src/context/ExpenseContext.tsx` – API-backed month, transaction, category, dashboard, and budget state.
- `src/pages` – Dashboard, Transactions, Analytics, Budget, Reports.
- `src/components` – Sidebar, modals (expense, budget, confirm delete), charts, shared UI.

The frontend calls the API through Vite's `/api` proxy, which forwards requests to `http://localhost:18080`.
