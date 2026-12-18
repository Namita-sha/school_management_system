import useQueryState from '../hooks/useQueryState';
import DayTab from '../components/teacherAttendance/DayTab';
import MarkTab from '../components/teacherAttendance/MarkTab';
import TeacherTab from '../components/teacherAttendance/TeacherTab';

const TABS = [
  { key: 'mark', label: 'Mark' },
  { key: 'date', label: 'Date-wise' },
  { key: 'teacher', label: 'Teacher-wise' },
] as const;

type TabKey = (typeof TABS)[number]['key'];

export default function TeacherAttendancePage() {
 const { get, set } = useQueryState();
const tabParam = get('tab');
const tab: TabKey = TABS.some((t) => t.key === tabParam) ? (tabParam as TabKey) : 'mark';

  return (
    <div>
      <h1 className="font-display text-2xl text-sky-deep">Teacher Attendance</h1>

      <div className="mt-4 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => set({ tab: t.key, date: '', teacher: '', month: '' })}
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

      {tab === 'mark' && <MarkTab />}
      {tab === 'date' && <DayTab />}
      {tab === 'teacher' && <TeacherTab />}
    </div>
  );
}