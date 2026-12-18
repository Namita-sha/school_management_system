import { useEffect, useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import { getMyAttendance } from '../services/attendanceApi';
import type { AttendanceStatus, MyAttendance } from '../types/attendance';
import useQueryState from '../hooks/useQueryState';

const statusTone: Record<AttendanceStatus, 'green' | 'red' | 'amber'> = {
  present: 'green',
  absent: 'red',
  late: 'amber',
};

const statusLabel: Record<AttendanceStatus, string> = {
  present: 'Present',
  absent: 'Absent',
  late: 'Late',
};

const formatDate = (value: string) => {
  const [year, month, day] = value.split('-');
  return `${day}-${month}-${year}`;
};

export default function MyAttendancePage() {
  const [data, setData] = useState<MyAttendance | null>(null);
  const { get, set } = useQueryState();
  const from = get('from');
  const to = get('to');
  const setFrom = (v: string) => set({ from: v });
  const setTo = (v: string) => set({ to: v });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (from && to && from > to) {
      setError('"From" date must not be after "To" date');
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const result = await getMyAttendance(from || undefined, to || undefined);
        if (!cancelled) setData(result);
      } catch {
        if (!cancelled) setError('Could not load your attendance');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();

    return () => {
      cancelled = true;
    };
  }, [from, to]);

  const summary = data?.summary;
  const percent =
    summary && summary.total > 0
      ? Math.round(((summary.present + summary.late) / summary.total) * 100)
      : null;

  const cards = summary
    ? [
      { label: 'Total', value: String(summary.total) },
      { label: 'Present', value: String(summary.present) },
      { label: 'Absent', value: String(summary.absent) },
      { label: 'Late', value: String(summary.late) },
      { label: 'Attendance', value: percent === null ? '-' : `${percent}%` },
    ]
    : [];

  return (
    <div>
      <h1 className="font-serif text-2xl text-brand">My Attendance</h1>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2 text-muted">
          From
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-lg border border-line bg-white px-3 py-2 text-sm text-black"
          />
        </label>
        <label className="flex items-center gap-2 text-muted">
          To
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-lg border border-line bg-white px-3 py-2 text-sm text-black"
          />
        </label>
        {(from || to) && (
          <button
            onClick={() => {
              set({ from: '', to: '' });
            }}
            className="rounded-lg border border-line bg-white px-3 py-2 hover:bg-page"
          >
            Clear dates
          </button>
        )}
      </div>

      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {data && !error && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {cards.map((c) => (
              <div key={c.label} className="rounded-lg border border-line bg-white p-4">
                <p className="text-xs text-muted">{c.label}</p>
                <p className="mt-1 text-2xl font-semibold text-brand">{c.value}</p>
              </div>
            ))}
          </div>

          {data.days.length === 0 ? (
            <p className="mt-4 text-muted">No attendance has been marked for this period.</p>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-soft text-brand">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.days.map((d, i) => (
                    <tr key={`${d.date}-${d.subject?.code ?? 'day'}-${i}`} className="border-t border-line">
                      <td className="px-4 py-3">{formatDate(d.date)}</td>
                      <td className="px-4 py-3">{d.subject ? d.subject.name : 'Whole day'}</td>
                      <td className="px-4 py-3">
                        <StatusBadge label={statusLabel[d.status]} tone={statusTone[d.status]} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}