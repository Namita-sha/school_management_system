import { useEffect, useMemo, useState } from 'react';
import { isAxiosError } from 'axios';
import AttendanceCalendar from '../AttendanceCalendar';
import { getClasses } from '../../services/studentApi';
import { getRoster } from '../../services/attendanceApi';
import { getHolidays } from '../../services/holidayApi';
import { getStudentAttendance } from '../../services/attendanceReportApi';
import type { RosterStudent } from '../../types/attendance';
import type { DayStatus, StudentAttendance } from '../../types/attendanceReport';
import { currentMonth, monthRange } from '../../utils/dates';
import useQueryState from '../../hooks/useQueryState';
import StatCards from './StatCards';

const MONTH_RE = /^\d{4}-\d{2}$/;

const selectClass =
  'rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-sky-main';

const SEVERITY: Record<DayStatus, number> = { present: 0, late: 1, absent: 2 };
interface ClassChoice {
  _id: string;
  grade: number | string;
}
const errorText = (err: unknown) =>
  isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong';

export default function StudentView({ fixedClasses }: { fixedClasses?: ClassChoice[] }) {
  const { get, set } = useQueryState();
  const useUrl = !fixedClasses; // embedded copies keep local state so they don't fight the host page's address

  const [classes, setClasses] = useState<ClassChoice[]>(fixedClasses ?? []);
  const [localClass, setLocalClass] = useState(fixedClasses?.length === 1 ? fixedClasses[0]._id : '');
  const [localStudent, setLocalStudent] = useState('');
  const [localMonth, setLocalMonth] = useState(currentMonth());

  const monthParam = get('month');
  const classId = useUrl ? get('class') : localClass;
  const studentId = useUrl ? get('student') : localStudent;
  const month = useUrl ? (MONTH_RE.test(monthParam) ? monthParam : currentMonth()) : localMonth;

  const setStudentId = (value: string) => (useUrl ? set({ student: value }) : setLocalStudent(value));
  const setMonth = (value: string) =>
    useUrl ? set({ month: value === currentMonth() ? '' : value }) : setLocalMonth(value);

  const [roster, setRoster] = useState<RosterStudent[]>([]);
  const [holidays, setHolidays] = useState<Record<string, string>>({});
  const [data, setData] = useState<StudentAttendance | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const year = Number(month.slice(0, 4));

  useEffect(() => {
    if (fixedClasses) return;
    let cancelled = false;
    getClasses()
      .then((list) => {
        if (!cancelled) setClasses(list);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load classes');
      });
    return () => {
      cancelled = true;
    };
  }, [fixedClasses]);

  useEffect(() => {
    if (!classId) return;
    let cancelled = false;
    getRoster(classId)
      .then((list) => {
        if (!cancelled) setRoster(list);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load students');
      });
    return () => {
      cancelled = true;
    };
  }, [classId]);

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
    if (!studentId) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { from, to } = monthRange(month);
        const result = await getStudentAttendance(studentId, from, to);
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
  }, [studentId, month]);

  const handleClassChange = (value: string) => {
    if (useUrl) {
      set({ class: value, student: '' }); 
    } else {
      setLocalClass(value);
      setLocalStudent('');
    }
    setData(null);
  };

  const students = classId ? roster : [];
  const shown = studentId ? data : null;

  const wholeDay = useMemo(() => (shown ? shown.days.filter((d) => d.subject === null) : []), [shown]);

  const statuses = useMemo(() => {
    const map: Record<string, DayStatus> = {};
    wholeDay.forEach((d) => {
      const existing = map[d.date];
      if (!existing || SEVERITY[d.status] > SEVERITY[existing]) map[d.date] = d.status;
    });
    return map;
  }, [wholeDay]);

  const count = (status: DayStatus) => wholeDay.filter((d) => d.status === status).length;
  const present = count('present');
  const late = count('late');
  const percentage = wholeDay.length ? Math.round(((present + late) / wholeDay.length) * 1000) / 10 : 0;

  return (
    <div>
      <div className="mt-4 flex flex-wrap gap-3">
        <select value={classId} onChange={(e) => handleClassChange(e.target.value)} className={selectClass}>
          <option value="">Select class</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>
              Class {c.grade}
            </option>
          ))}
        </select>
        <select
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          disabled={!classId}
          className={`${selectClass} disabled:opacity-50`}
        >
          <option value="">Select student</option>
          {students.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name} ({s.admissionNumber})
            </option>
          ))}
        </select>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {!studentId && !error && <p className="mt-4 text-muted">Choose a class and a student.</p>}
      {studentId && loading && <p className="mt-4 text-muted">Loading...</p>}

      {shown && (
        <>
          <StatCards
            cards={[
              { label: 'Days marked', value: String(wholeDay.length) },
              { label: 'Present', value: String(present) },
              { label: 'Absent', value: String(count('absent')) },
              { label: 'Late', value: String(late) },
              { label: 'Attendance', value: wholeDay.length ? `${percentage}%` : '-' },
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