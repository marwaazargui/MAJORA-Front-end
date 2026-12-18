import { Film, FileText, MoreHorizontal, ShoppingBag, Bus, Utensils } from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import type { CategoryName } from '../types';

const icons: Record<string, typeof Utensils> = {
  Food: Utensils,
  Transport: Bus,
  Shopping: ShoppingBag,
  Bills: FileText,
  Entertainment: Film,
  Others: MoreHorizontal,
};

export function CategoryIcon({ name }: { name: CategoryName }) {
  const { categories } = useExpenses();
  const Icon = icons[name] ?? MoreHorizontal;
  const c = categories.find((category) => category.name === name);
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: c?.tint ?? '#F1F5F9', color: c?.text ?? '#64748B' }}>
      <Icon size={18} />
    </span>
  );
}

export function CategoryBadge({ name }: { name: CategoryName }) {
  const { categories } = useExpenses();
  const c = categories.find((category) => category.name === name);
  return (
    <span className="inline-block rounded-md px-2.5 py-1 text-xs font-medium" style={{ background: c?.tint ?? '#F1F5F9', color: c?.text ?? '#64748B' }}>
      {name}
    </span>
  );
}
