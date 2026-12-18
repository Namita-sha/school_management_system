import { useEffect, useMemo, useState } from 'react';
import AttendanceCalendar from '../components/AttendanceCalendar';
import { getHolidays } from '../services/holidayApi';
import { currentMonth, monthLabel } from '../utils/dates';
import useQueryState from '../hooks/useQueryState';

export default function HolidayCalendarPage() {
const { get, set } = useQueryState();
const monthParam = get('month');
const month = /^\d{4}-\d{2}$/.test(monthParam) ? monthParam : currentMonth();
const setMonth = (value: string) => set({ month: value === currentMonth() ? '' : value });
  const [list, setList] = useState<{ date: string; title: string }[]>([]);
  const [error, setError] = useState('');

  const year = Number(month.slice(0, 4));

  useEffect(() => {
    let cancelled = false;
    getHolidays(year)
      .then((holidays) => {
        if (cancelled) return;
        setError('');
        setList(holidays.map((h) => ({ date: h.date.slice(0, 10), title: h.title })));
      })
      .catch(() => {
        if (!cancelled) setError('Could not load holidays');
      });
    return () => {
      cancelled = true;
    };
  }, [year]);

  const holidayMap = useMemo(() => Object.fromEntries(list.map((h) => [h.date, h.title])), [list]);
  const thisMonth = useMemo(
    () => list.filter((h) => h.date.startsWith(month)).sort((a, b) => a.date.localeCompare(b.date)),
    [list, month]
  );

  return (
    <div>
      <h1 className="font-display text-2xl text-sky-deep">Holiday calendar</h1>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <AttendanceCalendar month={month} statuses={{}} holidays={holidayMap} onMonthChange={setMonth} showLegend={false} />

        <div className="rounded-xl border border-line bg-white p-4">
          <h2 className="font-display text-lg text-sky-deep">{monthLabel(month)}</h2>
          {thisMonth.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No holidays this month.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {thisMonth.map((h) => (
                <li key={h.date} className="flex justify-between gap-3 border-b border-line pb-2">
                  <span className="font-medium">{h.title}</span>
                  <span className="whitespace-nowrap text-muted">{h.date.slice(8)}/{h.date.slice(5, 7)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}