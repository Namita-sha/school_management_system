import { useEffect, useMemo, useState } from 'react';
import AttendanceCalendar from '../components/AttendanceCalendar';
import StatCards from '../components/attendanceReports/StatCards';
import { getMyAttendance } from '../services/attendanceApi';
import { getHolidays } from '../services/holidayApi';
import type { DayStatus } from '../types/attendanceReport';
import useQueryState from '../hooks/useQueryState';
import { currentMonth, monthRange } from '../utils/dates';

const SEVERITY: Record<DayStatus, number> = { present: 0, late: 1, absent: 2 };

export default function MyCalendarPage() {
  const { get, set } = useQueryState();
const monthParam = get('month');
const month = /^\d{4}-\d{2}$/.test(monthParam) ? monthParam : currentMonth();
const setMonth = (value: string) => set({ month: value === currentMonth() ? '' : value });
  const [days, setDays] = useState<{ date: string; status: DayStatus; subject: unknown }[]>([]);
  const [holidays, setHolidays] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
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
        const result = await getMyAttendance(from, to);
        if (!cancelled) setDays(result.days);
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
  }, [month]);

  const wholeDay = useMemo(() => days.filter((d) => d.subject === null), [days]);

  const statuses = useMemo(() => {
    const map: Record<string, DayStatus> = {};
    wholeDay.forEach((d) => {
      const existing = map[d.date];
      if (!existing || SEVERITY[d.status] > SEVERITY[existing]) map[d.date] = d.status;
    });
    return map;
  }, [wholeDay]);

  const count = (s: DayStatus) => wholeDay.filter((d) => d.status === s).length;
  const attended = count('present') + count('late');
  const percentage = wholeDay.length ? Math.round((attended / wholeDay.length) * 1000) / 10 : 0;

  return (
    <div>
      <h1 className="font-display text-2xl text-sky-deep">Attendance calendar</h1>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-4 text-muted">Loading...</p>}

      <StatCards
        cards={[
          { label: 'Days marked', value: String(wholeDay.length) },
          { label: 'Present', value: String(count('present')) },
          { label: 'Absent', value: String(count('absent')) },
          { label: 'Late', value: String(count('late')) },
          { label: 'Attendance', value: wholeDay.length ? `${percentage}%` : '-' },
        ]}
      />

      <div className="mt-6 max-w-2xl">
        <AttendanceCalendar month={month} statuses={statuses} holidays={holidays} onMonthChange={setMonth} />
      </div>
    </div>
  );
}