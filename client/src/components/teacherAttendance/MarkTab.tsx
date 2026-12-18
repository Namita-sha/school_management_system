import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { getHolidays } from '../../services/holidayApi';
import { getTeacherDay, saveTeacherAttendance } from '../../services/teacherAttendanceApi';
import type { DayStatus } from '../../types/attendanceReport';
import type { TeacherDayRow } from '../../types/teacherAttendance';
import { todayString } from '../../utils/dates';
import useQueryState from '../../hooks/useQueryState';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const STATUS_OPTIONS: { value: DayStatus; label: string; active: string }[] = [
  { value: 'present', label: 'Present', active: 'border-green-600 bg-green-600 text-white' },
  { value: 'absent', label: 'Absent', active: 'border-red-600 bg-red-600 text-white' },
  { value: 'late', label: 'Late', active: 'border-amber-500 bg-amber-500 text-white' },
];

const errorText = (err: unknown) =>
  isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong';

export default function MarkTab() {
  const { get, set } = useQueryState();
  const dateParam = get('date');
  const date = DATE_RE.test(dateParam) ? dateParam : todayString();
  const setDate = (value: string) => set({ date: value === todayString() ? '' : value });
  const [teachers, setTeachers] = useState<TeacherDayRow[]>([]);
  const [statuses, setStatuses] = useState<Record<string, DayStatus>>({});
  const [alreadyMarked, setAlreadyMarked] = useState(false);
  const [holidays, setHolidays] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const year = Number(date.slice(0, 4));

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
    if (!date) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      setMessage('');
      try {
        const sheet = await getTeacherDay(date);
        if (cancelled) return;
        const next: Record<string, DayStatus> = {};
        sheet.teachers.forEach((t) => {
          next[t._id] = t.status ?? 'present';
        });
        setTeachers(sheet.teachers);
        setStatuses(next);
        setAlreadyMarked(sheet.marked);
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

  const holidayName = date ? holidays[date] : undefined;
  const shown = date ? teachers : [];

  const setStatus = (teacherId: string, status: DayStatus) => {
    setStatuses({ ...statuses, [teacherId]: status });
    setMessage('');
  };

  const setAll = (status: DayStatus) => {
    const next: Record<string, DayStatus> = {};
    teachers.forEach((t) => {
      next[t._id] = status;
    });
    setStatuses(next);
    setMessage('');
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await saveTeacherAttendance({
        date,
        records: teachers.map((t) => ({ teacher: t._id, status: statuses[t._id] })),
      });
      setAlreadyMarked(true);
      setMessage('Attendance saved');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const countOf = (status: DayStatus) => shown.filter((t) => statuses[t._id] === status).length;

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
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      {holidayName && (
        <p className="mt-4 rounded-lg bg-sky-50 p-3 text-sm text-sky-deep">
          {holidayName} is a holiday. Attendance cannot be marked on this day.
        </p>
      )}
      {!date && <p className="mt-4 text-muted">Choose a date to start.</p>}
      {loading && <p className="mt-4 text-muted">Loading...</p>}

      {date && !loading && !error && shown.length === 0 && (
        <p className="mt-4 text-muted">No teachers found.</p>
      )}

      {date && !loading && shown.length > 0 && (
        <>
          {alreadyMarked && (
            <p className="mt-4 text-sm text-muted">
              Attendance was already marked for this day. Saving will update it.
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">Mark all:</span>
            {STATUS_OPTIONS.map((o) => (
              <button
                key={o.value}
                onClick={() => setAll(o.value)}
                className="rounded-lg border border-line bg-white px-3 py-1.5 hover:bg-page"
              >
                {o.label}
              </button>
            ))}
          </div>

          <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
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
                {shown.map((t) => (
                  <tr key={t._id} className="border-t border-line">
                    <td className="px-4 py-3">{t.employeeId}</td>
                    <td className="px-4 py-3">{t.name}</td>
                    <td className="px-4 py-3">{t.department}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {STATUS_OPTIONS.map((o) => (
                          <button
                            key={o.value}
                            onClick={() => setStatus(t._id, o.value)}
                            className={`rounded-lg border px-3 py-1 text-xs ${statuses[t._id] === o.value
                                ? o.active
                                : 'border-line bg-white text-muted hover:bg-page'
                              }`}
                          >
                            {o.label}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm text-muted">
              {countOf('present')} present · {countOf('absent')} absent · {countOf('late')} late
            </span>
            <button
              onClick={handleSave}
              disabled={saving || Boolean(holidayName)}
              className="rounded-lg bg-brand px-5 py-2 text-sm text-white disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save attendance'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}