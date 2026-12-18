import ClassView from '../components/attendanceReports/ClassView';
import DayView from '../components/attendanceReports/DayView';
import StudentView from '../components/attendanceReports/StudentView';
import useQueryState from '../hooks/useQueryState';

const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'class', label: 'Class-wise' },
  { key: 'date', label: 'Date-wise' },
  { key: 'student', label: 'Student-wise' },
] as const;

type TabKey = (typeof TABS)[number]['key'];

export default function AttendanceReportsPage() {
  const { get, set } = useQueryState();
  const tabParam = get('tab');
  const tab: TabKey = TABS.some((t) => t.key === tabParam) ? (tabParam as TabKey) : 'overview';

  return (
    <div>
      <h1 className="font-display text-2xl text-sky-deep">Attendance</h1>

      <div className="mt-4 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.key}
            
            onClick={() =>
              set({
                tab: t.key,
                class: '',
                month: '',
                low: '',
                date: '',
                student: '',
              })
            }
            className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.key
                ? 'border-sky-main text-sky-deep'
                : 'border-transparent text-muted hover:text-sky-deep'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && <DayView pickDate={false} />}
      {tab === 'class' && <ClassView />}
      {tab === 'date' && <DayView pickDate />}
      {tab === 'student' && <StudentView />}
    </div>
  );
}