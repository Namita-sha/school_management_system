import { ChevronLeft, ChevronRight } from 'lucide-react';
import { monthLabel, pad, shiftMonth } from '../utils/dates';
import type { DayStatus } from '../types/attendanceReport';

interface Props {
  month: string; 
  statuses: Record<string, DayStatus>; 
  holidays?: Record<string, string>; 
  onMonthChange: (month: string) => void;
  showLegend?: boolean;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const statusStyle: Record<DayStatus, string> = {
  present: 'border-green-200 bg-green-100 text-green-800',
  absent: 'border-red-200 bg-red-100 text-red-800',
  late: 'border-amber-200 bg-amber-100 text-amber-800',
};

export default function AttendanceCalendar({ month, statuses, holidays = {}, onMonthChange ,showLegend = true }: Props) {
  const [year, m] = month.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const firstColumn = (new Date(Date.UTC(year, m - 1, 1)).getUTCDay() + 6) % 7; // Monday = 0

  const cells = [
    ...Array.from({ length: firstColumn }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => onMonthChange(shiftMonth(month, -1))}
          aria-label="Previous month"
          className="rounded-lg border border-line p-2 hover:bg-page"
        >
          <ChevronLeft size={18} />
        </button>
        <h2 className="font-display text-lg text-sky-deep">{monthLabel(month)}</h2>
        <button
          onClick={() => onMonthChange(shiftMonth(month, 1))}
          aria-label="Next month"
          className="rounded-lg border border-line p-2 hover:bg-page"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-xs text-muted">
        {WEEKDAYS.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="mt-1.5 grid grid-cols-7 gap-1.5">
        {cells.map((day, index) => {
          if (day === null) return <div key={`blank-${index}`} />;

          const date = `${month}-${pad(day)}`;
          const status = statuses[date];
          const holiday = holidays[date];
          const isWeekend = index % 7 >= 5;

          let style = isWeekend ? 'border-line bg-page text-muted' : 'border-line bg-white';
          let label = '';
          if (holiday) {
            style = 'border-sky-200 bg-sky-50 text-sky-deep';
            label = holiday;
          } else if (status) {
            style = statusStyle[status];
            label = status;
          }

          return (
            <div
              key={date}
              title={label || undefined}
              className={`flex h-16 flex-col rounded-lg border p-1.5 text-xs ${style}`}
            >
              <span className="font-medium">{day}</span>
              <span className="mt-auto truncate text-[10px] capitalize">{label}</span>
            </div>
          );
        })}
      </div>
            {showLegend ? (
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-green-300" /> Present</span>
          <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-red-300" /> Absent</span>
          <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-amber-300" /> Late</span>
          <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-sky-200" /> Holiday</span>
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-1.5 text-xs text-muted">
          <i className="h-3 w-3 rounded bg-sky-200" /> Holiday
        </div>
      )}
    </div>
  );
}