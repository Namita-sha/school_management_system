import { useEffect, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { applyLeave, cancelLeave, getMyLeaves } from '../services/leaveApi';
import type { Leave, LeaveForm, LeaveStatus } from '../types/leave';

const emptyForm: LeaveForm = { fromDate: '', toDate: '', reason: '' };
const today = new Date().toISOString().slice(0, 10);

const inputClass =
  'w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-sky-main';

const badgeClass: Record<LeaveStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

const errorText = (err: unknown) =>
  isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong';

export default function LeavesPage() {
  const [form, setForm] = useState<LeaveForm>(emptyForm);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const data = await getMyLeaves();
        if (!cancelled) setLeaves(data);
      } catch {
        if (!cancelled) setError('Could not load your leaves');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!form.fromDate || !form.toDate || !form.reason.trim()) {
      setError('From date, to date and reason are required');
      return;
    }
    if (form.toDate < form.fromDate) {
      setError('To date cannot be before from date');
      return;
    }

    setSaving(true);
    try {
      await applyLeave(form);
      setMessage('Leave request sent');
      setForm(emptyForm);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (l: Leave) => {
    if (!window.confirm('Cancel this leave request?')) return;
    setError('');
    setMessage('');
    try {
      await cancelLeave(l._id);
      setMessage('Leave cancelled');
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl text-sky-deep">Leaves</h1>

      <form
        onSubmit={handleSubmit}
        className="mt-4 grid gap-3 rounded-xl border border-line bg-white p-4 sm:grid-cols-4"
      >
        <input
          type="date"
          min={today}
          value={form.fromDate}
          onChange={(e) => setForm({ ...form, fromDate: e.target.value })}
          className={inputClass}
        />
        <input
          type="date"
          min={form.fromDate || today}
          value={form.toDate}
          onChange={(e) => setForm({ ...form, toDate: e.target.value })}
          className={inputClass}
        />
        <input
          value={form.reason}
          onChange={(e) => setForm({ ...form, reason: e.target.value })}
          placeholder="Reason"
          className={inputClass}
        />
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-sky-main px-4 py-2 text-sm font-medium text-white hover:bg-sky-deep disabled:opacity-60"
        >
          {saving ? 'Sending...' : 'Apply'}
        </button>
      </form>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</p>}

      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {!loading && leaves.length === 0 && <p className="mt-4 text-muted">No leave requests yet.</p>}

      {leaves.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-soft text-brand">
              <tr>
                <th className="px-4 py-3">From</th>
                <th className="px-4 py-3">To</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Principal's note</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((l) => (
                <tr key={l._id} className="border-t border-line">
                  <td className="whitespace-nowrap px-4 py-3">{formatDate(l.fromDate)}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDate(l.toDate)}</td>
                  <td className="px-4 py-3">{l.reason}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${badgeClass[l.status]}`}>
                      {l.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted">{l.reviewNote || '-'}</td>
                  <td className="px-4 py-3">
                    {l.status === 'pending' && (
                      <button
                        onClick={() => handleCancel(l)}
                        className="text-xs text-red-600 hover:underline"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
