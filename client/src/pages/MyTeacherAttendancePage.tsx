import { useEffect, useMemo, useState } from 'react';
import { isAxiosError } from 'axios';
import AttendanceCalendar from '../components/AttendanceCalendar';
import StatCards from '../components/attendanceReports/StatCards';
import { getHolidays } from '../services/holidayApi';
import { getMyTeacherAttendance } from '../services/teacherAttendanceApi';
import type { DayStatus } from '../types/attendanceReport';
import type { TeacherAttendanceData } from '../types/teacherAttendance';
import { currentMonth, monthRange } from '../utils/dates';
import useQueryState from '../hooks/useQueryState';

const errorText = (err: unknown) =>
  isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong';

export default function MyTeacherAttendancePage() {
  const { get, set } = useQueryState();
  const monthParam = get('month');
  const month = /^\d{4}-\d{2}$/.test(monthParam) ? monthParam : currentMonth();
  const setMonth = (value: string) => set({ month: value === currentMonth() ? '' : value });
  const [holidays, setHolidays] = useState<Record<string, string>>({});
  const [data, setData] = useState<TeacherAttendanceData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const year = Number(month.slice(0, 4));

  useEffect(() => {
    let cancelled = false;
    getHolidays(year)
      .then((list) => {
        if (!cancelled) setHolidays(Object.fromEntries(list.map((h) => [h.date.slice(0, 10), h.title])));
      })
      .catch(() => {
        if (!cancelled) setHolidays({});
      });
    return () => {
      cancelled = true;
    };
  }, [year]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { from, to } = monthRange(month);
        const result = await getMyTeacherAttendance(from, to);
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
  }, [month]);

  const statuses = useMemo(() => {
    const map: Record<string, DayStatus> = {};
    data?.days.forEach((d) => {
      map[d.date] = d.status;
    });
    return map;
  }, [data]);

  const summary = data?.summary;

  return (
    <div>
      <h1 className="font-display text-2xl text-sky-deep">My Attendance</h1>
      <p className="mt-1 text-sm text-muted">Attendance marked for you by the principal. Late counts as attended.</p>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-4 text-muted">Loading...</p>}

      {summary && (
        <>
          <StatCards
            cards={[
              { label: 'Days marked', value: String(summary.total) },
              { label: 'Present', value: String(summary.present) },
              { label: 'Absent', value: String(summary.absent) },
              { label: 'Late', value: String(summary.late) },
              { label: 'This month', value: summary.total > 0 ? `${summary.percentage}%` : '-' },
            ]}
          />
          <div className="mt-6 max-w-2xl">
            <AttendanceCalendar month={month} statuses={statuses} holidays={holidays} onMonthChange={setMonth} />
          </div>
        </>
      )}
    </div>
  );
}