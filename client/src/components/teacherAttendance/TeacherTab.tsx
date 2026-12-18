import { useEffect, useMemo, useState } from 'react';
import { isAxiosError } from 'axios';
import AttendanceCalendar from '../AttendanceCalendar';
import StatCards from '../attendanceReports/StatCards';
import { getHolidays } from '../../services/holidayApi';
import { getTeacherAttendance, getTeacherRoster } from '../../services/teacherAttendanceApi';
import type { DayStatus } from '../../types/attendanceReport';
import type { TeacherAttendanceData, TeacherOption } from '../../types/teacherAttendance';
import { currentMonth, monthRange } from '../../utils/dates';
import useQueryState from '../../hooks/useQueryState';

const MONTH_RE = /^\d{4}-\d{2}$/;
const selectClass =
  'rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-sky-main';

const errorText = (err: unknown) =>
  isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong';

export default function TeacherTab() {
  const [teachers, setTeachers] = useState<TeacherOption[]>([]);
  const { get, set } = useQueryState();
  const teacherId = get('teacher');
  const monthParam = get('month');
  const month = MONTH_RE.test(monthParam) ? monthParam : currentMonth();
  const setMonth = (value: string) => set({ month: value === currentMonth() ? '' : value });
  const [holidays, setHolidays] = useState<Record<string, string>>({});
  const [data, setData] = useState<TeacherAttendanceData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const year = Number(month.slice(0, 4));

  useEffect(() => {
    let cancelled = false;
    getTeacherRoster()
      .then((list) => {
        if (!cancelled) setTeachers(list);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load teachers');
      });
    return () => {
      cancelled = true;
    };
  }, []);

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
    if (!teacherId) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { from, to } = monthRange(month);
        const result = await getTeacherAttendance(teacherId, from, to);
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
  }, [teacherId, month]);

  const shown = teacherId ? data : null;

  const statuses = useMemo(() => {
    const map: Record<string, DayStatus> = {};
    shown?.days.forEach((d) => {
      map[d.date] = d.status;
    });
    return map;
  }, [shown]);

  const summary = shown?.summary;
  return (
    <div>
      <div className="mt-4 flex flex-wrap gap-3">
        <select
          value={teacherId}
          onChange={(e) => {
            set({ teacher: e.target.value });
            setData(null);
          }}
          className={selectClass}
        >
          <option value="">Select teacher</option>
          {teachers.map((t) => (
            <option key={t._id} value={t._id}>
              {t.name} ({t.employeeId})
            </option>
          ))}
        </select>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {!teacherId && !error && <p className="mt-4 text-muted">Choose a teacher.</p>}
      {teacherId && loading && <p className="mt-4 text-muted">Loading...</p>}

      {shown && summary && (
        <>
          <StatCards
            cards={[
              { label: 'Days marked', value: String(summary.total) },
              { label: 'Present', value: String(summary.present) },
              { label: 'Absent', value: String(summary.absent) },
              { label: 'Late', value: String(summary.late) },
              { label: 'Attendance', value: summary.total > 0 ? `${summary.percentage}%` : '-' },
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