import { useEffect, useMemo, useState } from 'react';
import { isAxiosError } from 'axios';
import { getClasses } from '../../services/studentApi';
import { getClassReport } from '../../services/attendanceReportApi';
import type { ClassReport } from '../../types/attendanceReport';
import { currentMonth, monthLabel, monthRange } from '../../utils/dates';
import useQueryState from '../../hooks/useQueryState';
import StatCards from './StatCards';

const LOW = 75;
const MONTH_RE = /^\d{4}-\d{2}$/;

const selectClass =
  'rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-sky-main';

const errorText = (err: unknown) =>
  isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong';

interface ClassChoice {
  _id: string;
  grade: number | string;
}

export default function ClassView({ fixedClasses }: { fixedClasses?: ClassChoice[] }) {
  const { get, set } = useQueryState();
  const useUrl = !fixedClasses;

  const [classes, setClasses] = useState<ClassChoice[]>(fixedClasses ?? []);
  const [localClass, setLocalClass] = useState(fixedClasses?.length === 1 ? fixedClasses[0]._id : '');
  const [localMonth, setLocalMonth] = useState(currentMonth());
  const [localLow, setLocalLow] = useState(false);

  const monthParam = get('month');
  const classId = useUrl ? get('class') : localClass;
  const month = useUrl ? (MONTH_RE.test(monthParam) ? monthParam : currentMonth()) : localMonth;
  const lowOnly = useUrl ? get('low') === '1' : localLow;

  const setClassId = (value: string) => (useUrl ? set({ class: value }) : setLocalClass(value));
  const setMonth = (value: string) =>
    useUrl ? set({ month: value === currentMonth() ? '' : value }) : setLocalMonth(value);
  const setLowOnly = (value: boolean) =>
    useUrl ? set({ low: value ? '1' : '' }) : setLocalLow(value);

  const [report, setReport] = useState<ClassReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
    if (!classId || !month) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { from, to } = monthRange(month);
        const result = await getClassReport(classId, from, to);
        if (!cancelled) setReport(result);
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
  }, [classId, month]);

  const ready = Boolean(classId && month);
  const shown = ready ? report : null;

  const rows = useMemo(() => {
    if (!shown) return [];
    return lowOnly ? shown.students.filter((s) => s.total > 0 && s.percentage < LOW) : shown.students;
  }, [shown, lowOnly]);

  const lowCount = shown ? shown.students.filter((s) => s.total > 0 && s.percentage < LOW).length : 0;

  return (
    <div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <select value={classId} onChange={(e) => setClassId(e.target.value)} className={selectClass}>
          <option value="">Select class</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>
              Class {c.grade}
            </option>
          ))}
        </select>
        <input
          type="month"
          value={month}
          max={currentMonth()}
          onChange={(e) => setMonth(e.target.value)}
          className={selectClass}
        />
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} />
          Below {LOW}% only
        </label>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {!ready && !error && <p className="mt-4 text-muted">Choose a class and a month.</p>}
      {ready && loading && <p className="mt-4 text-muted">Loading...</p>}

      {shown && (
        <>
          <StatCards
            cards={[
              { label: 'Class', value: `${shown.grade}` },
              { label: 'Days marked', value: String(shown.summary.daysMarked) },
              { label: 'Students', value: String(shown.students.length) },
              { label: 'Average attendance', value: `${shown.summary.averagePercentage}%` },
              { label: `Below ${LOW}%`, value: String(lowCount) },
            ]}
          />

          {shown.summary.daysMarked === 0 && (
            <p className="mt-4 text-sm text-muted">No attendance was marked in {monthLabel(month)}.</p>
          )}

          {rows.length > 0 && (
            <div className="mt-6 overflow-x-auto rounded-lg border border-line bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-soft text-brand">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Present</th>
                    <th className="px-4 py-3">Absent</th>
                    <th className="px-4 py-3">Late</th>
                    <th className="px-4 py-3">Days</th>
                    <th className="px-4 py-3">Attendance</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((s) => (
                    <tr key={s._id} className="border-t border-line">
                      <td className="px-4 py-3">
                        <p className="font-medium">{s.name}</p>
                        <p className="text-xs text-muted">{s.admissionNumber}</p>
                      </td>
                      <td className="px-4 py-3">{s.present}</td>
                      <td className="px-4 py-3">{s.absent}</td>
                      <td className="px-4 py-3">{s.late}</td>
                      <td className="px-4 py-3">{s.total}</td>
                      <td
                        className={`whitespace-nowrap px-4 py-3 font-medium ${
                          s.total > 0 && s.percentage < LOW ? 'text-red-600' : 'text-green-700'
                        }`}
                      >
                        {s.total > 0 ? `${s.percentage}%` : '-'}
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