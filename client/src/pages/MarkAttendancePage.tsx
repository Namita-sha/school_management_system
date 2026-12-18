import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { getMyClasses, getMySubjects } from '../services/teacherPortalApi';
import type { MySubject } from '../types/teacherPortal';
import { getRoster, getSavedAttendance, saveAttendance } from '../services/attendanceApi';
import type { AttendanceStatus, RosterStudent } from '../types/attendance';

const todayString = () => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

const STATUS_OPTIONS: { value: AttendanceStatus; label: string; active: string }[] = [
  { value: 'present', label: 'Present', active: 'border-green-600 bg-green-600 text-white' },
  { value: 'absent', label: 'Absent', active: 'border-red-600 bg-red-600 text-white' },
  { value: 'late', label: 'Late', active: 'border-amber-500 bg-amber-500 text-white' },
];

export default function MarkAttendancePage() {
  const [homeClasses, setHomeClasses] = useState<{ _id: string; grade: number }[]>([]);
  const [mySubjects, setMySubjects] = useState<MySubject[]>([]);
  const [classId, setClassId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(todayString());

  const [students, setStudents] = useState<RosterStudent[]>([]);
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [alreadyMarked, setAlreadyMarked] = useState(false);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [mine, subs] = await Promise.all([getMyClasses(), getMySubjects()]);
        setHomeClasses(mine.classes);
        setMySubjects(subs);
      } catch {
        setError('Could not load your classes');
      }
    };
    load();
  }, []);

  // classes where I am class teacher, plus classes where I teach a subject
  const classes = Array.from(
    new Map([
      ...homeClasses.map((c) => [c._id, c] as const),
      ...mySubjects.flatMap((s) => (s.schoolClass ? [[s.schoolClass._id, s.schoolClass] as const] : [])),
    ]).values()
  ).sort((a, b) => a.grade - b.grade);

  const subjects = mySubjects.filter((s) => s.schoolClass?._id === classId);
  const isHomeClass = homeClasses.some((c) => c._id === classId);

  useEffect(() => {
    if (!classId || !date) {
      setStudents([]);
      setStatuses({});
      setAlreadyMarked(false);
      return;
    }

    let cancelled = false;
    const loadSheet = async () => {
      setLoading(true);
      setError('');
      setMessage('');
      try {
        const [roster, saved] = await Promise.all([
          getRoster(classId),
          getSavedAttendance(classId, date, subjectId || undefined),
        ]);
        if (cancelled) return;

        const next: Record<string, AttendanceStatus> = {};
        roster.forEach((s) => {
          next[s._id] = 'present';
        });
        saved?.records.forEach((r) => {
          if (next[r.student._id] !== undefined) next[r.student._id] = r.status;
        });

        setStudents(roster);
        setStatuses(next);
        setAlreadyMarked(saved !== null);
      } catch {
        if (!cancelled) setError('Could not load the student list');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadSheet();

    return () => {
      cancelled = true;
    };
  }, [classId, subjectId, date]);

  const handleClassChange = (value: string) => {
    setClassId(value);
    setSubjectId('');
  };

  const setStatus = (studentId: string, status: AttendanceStatus) => {
    setStatuses({ ...statuses, [studentId]: status });
    setMessage('');
  };

  const setAll = (status: AttendanceStatus) => {
    const next: Record<string, AttendanceStatus> = {};
    students.forEach((s) => {
      next[s._id] = status;
    });
    setStatuses(next);
    setMessage('');
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await saveAttendance({
        schoolClass: classId,
        subject: subjectId || undefined,
        date,
        records: students.map((s) => ({ student: s._id, status: statuses[s._id] })),
      });
      setAlreadyMarked(true);
      setMessage('Attendance saved');
    } catch (err) {
      setError(
        isAxiosError(err)
          ? (err.response?.data?.message ?? 'Could not save attendance')
          : 'Could not save attendance'
      );
    } finally {
      setSaving(false);
    }
  };

  const countOf = (status: AttendanceStatus) =>
    students.filter((s) => statuses[s._id] === status).length;

  return (
    <div>
      <h1 className="font-serif text-2xl text-brand">Mark Attendance</h1>

      <div className="mt-4 flex flex-wrap gap-3">
        <select
          value={classId}
          onChange={(e) => handleClassChange(e.target.value)}
          className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
        >
          <option value="">Select class</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>
              Class {c.grade}
            </option>
          ))}
        </select>

        <select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          disabled={!classId}
          className="rounded-lg border border-line bg-white px-3 py-2 text-sm disabled:opacity-50"
        >
          {isHomeClass ? (
            <option value="">Whole day (no subject)</option>
          ) : (
            <option value="">Choose a subject</option>
          )}
          {subjects.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name} ({s.code})
            </option>
          ))}
        </select>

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

      {!classId && <p className="mt-4 text-muted">Choose a class to start.</p>}
      {loading && <p className="mt-4 text-muted">Loading...</p>}

      {classId && !loading && !error && students.length === 0 && (
        <p className="mt-4 text-muted">No students in this class.</p>
      )}

      {classId && !loading && students.length > 0 && (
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
                  <th className="px-4 py-3">Admission no.</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s._id} className="border-t border-line">
                    <td className="px-4 py-3">{s.admissionNumber}</td>
                    <td className="px-4 py-3">{s.name}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {STATUS_OPTIONS.map((o) => (
                          <button
                            key={o.value}
                            onClick={() => setStatus(s._id, o.value)}
                            className={`rounded-lg border px-3 py-1 text-xs ${
                              statuses[s._id] === o.value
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
              disabled={saving}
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