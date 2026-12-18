import { FormEvent, useState } from 'react';
import Modal, { Field } from './Modal';
import { useExpenses } from '../context/ExpenseContext';

export default function BudgetModal({ onClose }: { onClose: () => void }) {
  const { budget, setBudget } = useExpenses();
  const [monthly, setMonthly] = useState(String(budget.monthly));
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    const m = parseFloat(monthly);
    if (!(m > 0)) return setError('Enter a monthly budget greater than 0.');
    try {
      await setBudget({ ...budget, monthly: m });
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to update the budget.');
    }
  }

  return (
    <Modal title="Edit budget" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <Field label="Monthly budget (€)" error={error}>
          <input className="field" autoFocus type="number" min="0" step="1" value={monthly} onChange={(e) => setMonthly(e.target.value)} />
        </Field>
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary">Save budget</button>
        </div>
      </form>
    </Modal>
  );
}
