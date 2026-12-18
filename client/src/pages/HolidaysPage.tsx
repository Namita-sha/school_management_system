import { useEffect, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { useAuth } from '../context/AuthContext';
import { addHoliday, deleteHoliday, getHolidays, updateHoliday } from '../services/holidayApi';
import type { Holiday, HolidayForm } from '../types/holiday';
import useQueryState from '../hooks/useQueryState';

const emptyForm: HolidayForm = { title: '', date: '', description: '' };
const thisYear = new Date().getFullYear();
const years = [thisYear - 1, thisYear, thisYear + 1, thisYear + 2];

const inputClass =
  'w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-sky-main';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

const errorText = (err: unknown) =>
  isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong';

export default function HolidaysPage() {
  const { user } = useAuth();
  const canEdit = user?.role === 'principal';

  const { get, set } = useQueryState();
const yearParam = Number(get('year'));
const year = years.includes(yearParam) ? yearParam : thisYear;
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [form, setForm] = useState<HolidayForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getHolidays(year);
        if (!cancelled) setHolidays(data);
      } catch {
        if (!cancelled) setError('Could not load holidays');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [year, reloadKey]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!form.title.trim() || !form.date) {
      setError('Title and date are required');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateHoliday(editingId, form);
        setMessage('Holiday updated');
      } else {
        await addHoliday(form);
        setMessage('Holiday added');
      }
      resetForm();
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (h: Holiday) => {
    setEditingId(h._id);
    setForm({ title: h.title, date: h.date.slice(0, 10), description: h.description ?? '' });
    setError('');
    setMessage('');
  };

  const handleDelete = async (h: Holiday) => {
    if (!window.confirm(`Delete "${h.title}"?`)) return;
    setError('');
    setMessage('');
    try {
      await deleteHoliday(h._id);
      if (editingId === h._id) resetForm();
      setMessage('Holiday deleted');
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl text-sky-deep">Holidays</h1>
        <select
          value={year}
          onChange={(e) => set({ year: Number(e.target.value) === thisYear ? '' : e.target.value })}
          className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      {canEdit && (
        <form
          onSubmit={handleSubmit}
          className="mt-4 grid gap-3 rounded-xl border border-line bg-white p-4 sm:grid-cols-4"
        >
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Holiday name"
            className={inputClass}
          />
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className={inputClass}
          />
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Note (optional)"
            className={inputClass}
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-md bg-sky-main px-4 py-2 text-sm font-medium text-white hover:bg-sky-deep disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Update' : 'Add'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-md border border-line bg-white px-3 py-2 text-sm hover:bg-page"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</p>}

      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {!loading && !error && holidays.length === 0 && (
        <p className="mt-4 text-muted">No holidays added for {year}.</p>
      )}

      {holidays.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-soft text-brand">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Holiday</th>
                <th className="px-4 py-3">Note</th>
                {canEdit && <th className="px-4 py-3">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {holidays.map((h) => (
                <tr key={h._id} className="border-t border-line">
                  <td className="whitespace-nowrap px-4 py-3">{formatDate(h.date)}</td>
                  <td className="px-4 py-3 font-medium">{h.title}</td>
                  <td className="px-4 py-3 text-muted">{h.description || '-'}</td>
                  {canEdit && (
                    <td className="px-4 py-3">
                      <div className="flex gap-3 text-xs">
                        <button onClick={() => startEdit(h)} className="text-sky-main hover:underline">
                          Edit
                        </button>
                        <button onClick={() => handleDelete(h)} className="text-red-600 hover:underline">
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
