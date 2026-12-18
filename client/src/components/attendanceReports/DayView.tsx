import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { getDaySummary } from '../../services/attendanceReportApi';
import type { DaySummary } from '../../types/attendanceReport';
import { todayString } from '../../utils/dates';
import useQueryState from '../../hooks/useQueryState';
import StatCards from './StatCards';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const errorText = (err: unknown) =>
  isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong';

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

export default function DayView({ pickDate }: { pickDate: boolean }) {
  const { get, set } = useQueryState();

  // only the date-wise tab keeps its date in the address; Overview always shows today
  const dateParam = get('date');
  const date = pickDate && DATE_RE.test(dateParam) ? dateParam : todayString();
  const setDate = (value: string) => set({ date: value === todayString() ? '' : value });

  const [data, setData] = useState<DaySummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!date) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const result = await getDaySummary(date);
        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled) setError(errorText(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [date]);

  const shown = date ? data : null;

  return (
    <div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {pickDate ? (
          <input
            type="date"
            value={date}
            max={todayString()}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
          />
        ) : (
          <p className="text-sm text-muted">{formatDate(date)}</p>
        )}
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-4 text-muted">Loading...</p>}

      {shown && (
        <>
          <StatCards
            cards={[
              { label: 'Classes marked', value: `${shown.totals.classesMarked}/${shown.totals.classesTotal}` },
              { label: 'Present', value: String(shown.totals.present) },
              { label: 'Absent', value: String(shown.totals.absent) },
              { label: 'Late', value: String(shown.totals.late) },
              { label: 'Attendance', value: `${shown.totals.percentage}%` },
            ]}
          />

          {shown.totals.classesMarked === 0 && (
            <p className="mt-4 text-sm text-muted">
              No attendance was marked on {formatDate(shown.date)}. This is normal on weekends and holidays.
            </p>
          )}

          <div className="mt-6 overflow-x-auto rounded-lg border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-soft text-brand">
                <tr>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Students</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Present</th>
                  <th className="px-4 py-3">Absent</th>
                  <th className="px-4 py-3">Late</th>
                  <th className="px-4 py-3">Attendance</th>
                </tr>
              </thead>
              <tbody>
                {shown.classes.map((c) => (
                  <tr key={c._id} className="border-t border-line">
                    <td className="whitespace-nowrap px-4 py-3 font-medium">Class {c.grade}</td>
                    <td className="px-4 py-3">{c.students}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          c.marked ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {c.marked ? 'Marked' : 'Not marked'}
                      </span>
                    </td>
                    <td className="px-4 py-3">{c.marked ? c.present : '-'}</td>
                    <td className="px-4 py-3">{c.marked ? c.absent : '-'}</td>
                    <td className="px-4 py-3">{c.marked ? c.late : '-'}</td>
                    <td className="px-4 py-3 font-medium">{c.marked ? `${c.percentage}%` : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}