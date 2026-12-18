import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import StatusBadge from '../StatusBadge';
import StatCards from '../attendanceReports/StatCards';
import { getTeacherDay } from '../../services/teacherAttendanceApi';
import type { DayStatus } from '../../types/attendanceReport';
import type { TeacherDaySheet } from '../../types/teacherAttendance';
import { todayString } from '../../utils/dates';
import useQueryState from '../../hooks/useQueryState';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const statusTone: Record<DayStatus, 'green' | 'red' | 'amber'> = {
  present: 'green',
  absent: 'red',
  late: 'amber',
};

const statusLabel: Record<DayStatus, string> = {
  present: 'Present',
  absent: 'Absent',
  late: 'Late',
};

const errorText = (err: unknown) =>
  isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong';

export default function DayTab() {
const { get, set } = useQueryState();
const dateParam = get('date');
const date = DATE_RE.test(dateParam) ? dateParam : todayString();
const setDate = (value: string) => set({ date: value === todayString() ? '' : value });
  const [data, setData] = useState<TeacherDaySheet | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!date) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const result = await getTeacherDay(date);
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
        <input
          type="date"
          value={date}
          max={todayString()}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
        />
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-4 text-muted">Loading...</p>}

      {shown && (
        <>
          <StatCards
            cards={[
              { label: 'Present', value: String(shown.totals.present) },
              { label: 'Absent', value: String(shown.totals.absent) },
              { label: 'Late', value: String(shown.totals.late) },
              { label: 'Not marked', value: String(shown.totals.notMarked) },
              { label: 'Attendance', value: shown.marked ? `${shown.totals.percentage}%` : '-' },
            ]}
          />

          {!shown.marked && (
            <p className="mt-4 text-sm text-muted">
              No teacher attendance was marked on this day. This is normal on weekends and holidays.
            </p>
          )}

          <div className="mt-6 overflow-x-auto rounded-lg border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-soft text-brand">
                <tr>
                  <th className="px-4 py-3">Employee ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {shown.teachers.map((t) => (
                  <tr key={t._id} className="border-t border-line">
                    <td className="px-4 py-3">{t.employeeId}</td>
                    <td className="px-4 py-3 font-medium">{t.name}</td>
                    <td className="px-4 py-3">{t.department}</td>
                    <td className="px-4 py-3">
                      {t.status ? (
                        <StatusBadge label={statusLabel[t.status]} tone={statusTone[t.status]} />
                      ) : (
                        <StatusBadge label="Not marked" tone="grey" />
                      )}
                    </td>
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