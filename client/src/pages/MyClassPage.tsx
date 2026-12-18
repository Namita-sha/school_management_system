import { useEffect, useState } from 'react';
import ClassView from '../components/attendanceReports/ClassView';
import ExamResultsPage from './ExamResultsPage';
import { getMyClasses } from '../services/teacherPortalApi';
import type { MyClassesResponse } from '../types/teacherPortal';
import StudentView from '../components/attendanceReports/StudentView';
import useQueryState from '../hooks/useQueryState';

const TABS = [
  { key: 'attendance', label: 'Attendance' },
  { key: 'student', label: 'Student attendance' },
  { key: 'results', label: 'Exam results' },
] as const;

type TabKey = (typeof TABS)[number]['key'];

export default function MyClassPage() {
  const [data, setData] = useState<MyClassesResponse | null>(null);
  const { get, set } = useQueryState();
  const tabParam = get('tab');
  const tab: TabKey = TABS.some((t) => t.key === tabParam) ? (tabParam as TabKey) : 'attendance';
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    getMyClasses()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load your class');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <h1 className="font-display text-2xl text-sky-deep">My class</h1>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-4 text-muted">Loading...</p>}

      {data && data.classes.length === 0 && (
        <p className="mt-4 text-muted">You are not the class teacher of any class yet.</p>
      )}

      {data && data.classes.length > 0 && (
        <>
          <p className="mt-2 text-sm text-muted">
            {data.classes.map((c) => `Class ${c.grade} (${c.students} students)`).join(', ')}
          </p>

          <div className="mt-4 flex gap-1 border-b border-line">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => set({ tab: t.key })}
                className={`border-b-2 px-4 py-2 text-sm font-medium transition-colors ${tab === t.key ? 'border-sky-main text-sky-deep' : 'border-transparent text-muted hover:text-sky-deep'
                  }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'attendance' && <ClassView fixedClasses={data.classes} />}
          {tab === 'student' && <StudentView fixedClasses={data.classes} />}
          {tab === 'results' && <ExamResultsPage fixedClasses={data.classes} />}
        </>
      )}
    </div>
  );
}