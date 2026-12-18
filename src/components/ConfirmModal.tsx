import { useState } from 'react';
import Modal from './Modal';

export default function ConfirmModal({ title, message, confirmLabel, onConfirm, onClose }: {
  title: string; message: string; confirmLabel: string; onConfirm: () => void | Promise<void>; onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function confirm() {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to complete this action.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <p className="mb-6 text-sm text-muted">{message}</p>
      {error && <p role="alert" className="mb-4 text-sm text-danger">{error}</p>}
      <div className="flex justify-end gap-3">
        <button className="btn-outline" disabled={busy} onClick={onClose}>Cancel</button>
        <button
          disabled={busy}
          className="inline-flex items-center rounded-lg bg-danger px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
          onClick={() => { void confirm(); }}
        >
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
