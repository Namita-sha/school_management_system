import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { getRoster } from '../services/attendanceApi';
import { getMySubjects } from '../services/teacherPortalApi';
import { getSubjectMarks, saveMarks } from '../services/marksApi';
import type { RosterStudent } from '../types/attendance';
import type { MySubject } from '../types/teacherPortal';
import useQueryState from '../hooks/useQueryState';

const examOptions = ['Unit Test 1', 'Unit Test 2', 'Mid Term', 'Final Exam'];

export default function EnterMarksPage() {
  const { get, set } = useQueryState();
  const highlightId = get('student');
  const classId = get('class');
  const subjectId = get('subject');
  const examName = get('exam');

  const [mySubjects, setMySubjects] = useState<MySubject[]>([]);
  const [maxMarks, setMaxMarks] = useState('50');

  const [students, setStudents] = useState<RosterStudent[]>([]);
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [alreadySaved, setAlreadySaved] = useState(false);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // only the classes of this teacher's own subjects
  const classes = Array.from(
    new Map(
      mySubjects.flatMap((s) => (s.schoolClass ? [[s.schoolClass._id, s.schoolClass] as const] : []))
    ).values()
  ).sort((a, b) => a.grade - b.grade);

  // only this teacher's subjects in the chosen class
  const subjects = mySubjects.filter((s) => s.schoolClass?._id === classId);

  useEffect(() => {
    const loadSubjects = async () => {
      try {
        setMySubjects(await getMySubjects());
      } catch {
        setError('Could not load your subjects');
      }
    };
    loadSubjects();
  }, []);

  useEffect(() => {
    if (!classId) {
      setStudents([]);
      return;
    }
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const roster = await getRoster(classId);
        if (cancelled) return;
        setStudents(roster);
        setMarks({});
      } catch {
        if (!cancelled) setError('Could not load this class');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [classId]);

  // load marks already saved for this subject and exam (waits a moment while typing)
  useEffect(() => {
    const exam = examName.trim();
    if (!subjectId || !exam || students.length === 0) {
      setAlreadySaved(false);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const saved = await getSubjectMarks(subjectId, exam);
        if (cancelled) return;
        const next: Record<string, string> = {};
        saved.forEach((m) => {
          next[m.student._id] = String(m.marksObtained);
        });
        setMarks(next);
        setAlreadySaved(saved.length > 0);
        if (saved.length > 0) setMaxMarks(String(saved[0].maxMarks));
      } catch {
        if (!cancelled) setError('Could not load saved marks');
      }
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [subjectId, examName, students]);

  const handleClassChange = (value: string) => {
    set({ class: value, subject: '', student: '' });
    setMessage('');
  };

  const handleSave = async () => {
    setError('');
    setMessage('');

    const max = Number(maxMarks);
    if (!subjectId) return setError('Choose a subject');
    if (!examName.trim()) return setError('Enter the exam name');
    if (!Number.isFinite(max) || max < 1) return setError('Maximum marks must be at least 1');

    const records = students
      .filter((s) => marks[s._id] !== undefined && marks[s._id] !== '')
      .map((s) => ({ student: s._id, marksObtained: Number(marks[s._id]) }));

    if (records.length === 0) return setError('Enter marks for at least one student');
    if (records.some((r) => !Number.isFinite(r.marksObtained) || r.marksObtained < 0)) {
      return setError('Marks must be numbers, 0 or more');
    }
    if (records.some((r) => r.marksObtained > max)) {
      return setError('Marks cannot be more than the maximum marks');
    }

    setSaving(true);
    try {
      await saveMarks({ subject: subjectId, examName: examName.trim(), maxMarks: max, records });
      setAlreadySaved(true);
      setMessage('Marks saved');
    } catch (err) {
      setError(
        isAxiosError(err) ? (err.response?.data?.message ?? 'Could not save marks') : 'Could not save marks'
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass = 'rounded-lg border border-line bg-white px-3 py-2 text-sm';
  return (
    <div>
      <h1 className="font-serif text-2xl text-brand">Enter Marks</h1>

      <div className="mt-4 flex flex-wrap gap-3">
        <select value={classId} onChange={(e) => handleClassChange(e.target.value)} className={inputClass}>
          <option value="">Select class</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>
              Class {c.grade}
            </option>
          ))}
        </select>

        <select
          value={subjectId}
          onChange={(e) => set({ subject: e.target.value })}
          disabled={!classId}
          className={`${inputClass} disabled:opacity-50`}
        >
          <option value="">Select subject</option>
          {subjects.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name} ({s.code})
            </option>
          ))}
        </select>

        <select value={examName} onChange={(e) => set({ exam: e.target.value })} className={inputClass}>
          <option value="">Select exam</option>
          {examOptions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-2 text-sm text-muted">
          Max marks
          <input
            type="number"
            min={1}
            value={maxMarks}
            onChange={(e) => setMaxMarks(e.target.value)}
            className={`${inputClass} w-24`}
          />
        </label>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</p>}

      {!classId && <p className="mt-4 text-muted">Choose a class to start.</p>}
      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {classId && !loading && students.length === 0 && (
        <p className="mt-4 text-muted">No students in this class.</p>
      )}

      {classId && !loading && students.length > 0 && (
        <>
          {alreadySaved && (
            <p className="mt-4 text-sm text-muted">
              Marks were already saved for this exam. Saving will update them.
            </p>
          )}

          <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-soft text-brand">
                <tr>
                  <th className="px-4 py-3">Admission no.</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Marks (out of {maxMarks || '-'})</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr
                    key={s._id}
                    className={`border-t border-line ${s._id === highlightId ? 'bg-yellow-50' : ''}`}
                  >
                    <td className="px-4 py-3">{s.admissionNumber}</td>
                    <td className="px-4 py-3">{s.name}</td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={0}
                        value={marks[s._id] ?? ''}
                        onChange={(e) => {
                          setMarks({ ...marks, [s._id]: e.target.value });
                          setMessage('');
                        }}
                        className={`${inputClass} w-28`}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded-lg bg-brand px-5 py-2 text-sm text-white disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save marks'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}