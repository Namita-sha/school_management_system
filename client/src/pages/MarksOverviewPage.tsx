import { useEffect, useMemo, useState } from 'react';
import { isAxiosError } from 'axios';
import { getClasses } from '../services/studentApi';
import { getSubjectOptions, getSubjects } from '../services/subjectApi';
import { deleteMarkEntry, getAllMarks, getExamNames, updateMarkEntry } from '../services/marksReportApi';
import type { MarksFilters, ReportMark } from '../types/marksReport';
import type { SchoolClass } from '../types/schoolClass';
import type { Subject, TeacherOption } from '../types/subject';
import useQueryState from '../hooks/useQueryState';

const PAGE_SIZE = 10;
const PASS_PERCENT = 40;

type SortKey = 'newest' | 'high' | 'low' | 'name';
type FilterKey = 'schoolClass' | 'subject' | 'examName' | 'teacher';

const SORT_KEYS: SortKey[] = ['newest', 'high', 'low', 'name'];
const filterParam: Record<FilterKey, string> = {
  schoolClass: 'class',
  subject: 'subject',
  examName: 'exam',
  teacher: 'teacher',
};

const selectClass =
  'rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-sky-main';

const percentClass = (p: number) =>
  p >= 75 ? 'text-green-700' : p >= 40 ? 'text-amber-600' : 'text-red-600';

const errorText = (err: unknown) =>
  isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong';

export default function MarksOverviewPage() {
  const { get, set } = useQueryState();

  const schoolClass = get('class');
  const subject = get('subject');
  const examName = get('exam');
  const teacher = get('teacher');
  const search = get('q');
  const sortParam = get('sort');
  const sortBy: SortKey = SORT_KEYS.includes(sortParam as SortKey) ? (sortParam as SortKey) : 'newest';
  const page = Math.max(1, Number(get('page')) || 1);

  // must stay the same object between renders unless a value changes, or the load effect would loop
  const filters = useMemo<MarksFilters>(
    () => ({ schoolClass, subject, examName, teacher }),
    [schoolClass, subject, examName, teacher]
  );

  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<TeacherOption[]>([]);
  const [exams, setExams] = useState<string[]>([]);
  const [marks, setMarks] = useState<ReportMark[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [editingId, setEditingId] = useState('');
  const [editValue, setEditValue] = useState('');

  // Dropdown lists: loaded once
  useEffect(() => {
    let cancelled = false;
    Promise.all([getClasses(), getSubjects(), getSubjectOptions(), getExamNames()])
      .then(([classList, subjectList, options, examList]) => {
        if (cancelled) return;
        setClasses(classList);
        setSubjects(subjectList);
        setTeachers(options.teachers);
        setExams(examList);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load the filter lists');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Marks: reloaded whenever a server-side filter changes
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getAllMarks(filters);
        if (!cancelled) setMarks(data);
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
  }, [filters, reloadKey]);

  const goToPage = (n: number) => set({ page: n <= 1 ? '' : String(n) });

  const changeFilter = (key: FilterKey, value: string) => {
    const changes: Record<string, string> = { [filterParam[key]]: value, page: '' };
    if (key === 'schoolClass') changes.subject = ''; // old subject may belong to another class
    set(changes);
  };

  const resetAll = () => {
    set({ class: '', subject: '', exam: '', teacher: '', q: '', sort: '', page: '' });
  };

  const startEdit = (m: ReportMark) => {
    setMessage('');
    setError('');
    setEditingId(m._id);
    setEditValue(String(m.marksObtained));
  };

  const saveEdit = async (m: ReportMark) => {
    const value = Number(editValue);
    if (editValue === '' || !Number.isFinite(value) || value < 0) {
      setError('Marks must be a number, 0 or more');
      return;
    }
    if (value > m.maxMarks) {
      setError(`Marks cannot be more than ${m.maxMarks}`);
      return;
    }
    setError('');
    try {
      await updateMarkEntry(m._id, value);
      setEditingId('');
      setMessage('Marks updated');
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(errorText(err));
    }
  };

  const handleDelete = async (m: ReportMark) => {
    if (!window.confirm(`Delete ${m.student?.name ?? 'this'} marks for ${m.examName}?`)) return;
    setError('');
    setMessage('');
    try {
      await deleteMarkEntry(m._id);
      setMessage('Marks entry deleted');
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(errorText(err));
    }
  };

  const subjectOptions = useMemo(
    () => subjects.filter((s) => !filters.schoolClass || s.schoolClass?._id === filters.schoolClass),
    [subjects, filters.schoolClass]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = marks.filter(
      (m) =>
        !q ||
        m.student?.name.toLowerCase().includes(q) ||
        m.student?.admissionNumber.toLowerCase().includes(q)
    );
    if (sortBy === 'high') list.sort((a, b) => b.percentage - a.percentage);
    if (sortBy === 'low') list.sort((a, b) => a.percentage - b.percentage);
    if (sortBy === 'name') {
      list.sort((a, b) => (a.student?.name ?? '').localeCompare(b.student?.name ?? ''));
    }
    return list;
  }, [marks, search, sortBy]);

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const rows = visible.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      <h1 className="font-display text-2xl text-sky-deep">Marks</h1>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <select value={filters.schoolClass} onChange={(e) => changeFilter('schoolClass', e.target.value)} className={selectClass}>
          <option value="">All classes</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>
              Class {c.grade}
            </option>
          ))}
        </select>

        <select value={filters.subject} onChange={(e) => changeFilter('subject', e.target.value)} className={selectClass}>
          <option value="">All subjects</option>
          {subjectOptions.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name} ({s.code})
            </option>
          ))}
        </select>

        <select value={filters.examName} onChange={(e) => changeFilter('examName', e.target.value)} className={selectClass}>
          <option value="">All exams</option>
          {exams.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <select value={filters.teacher} onChange={(e) => changeFilter('teacher', e.target.value)} className={selectClass}>
          <option value="">All teachers</option>
          {teachers.map((t) => (
            <option key={t.userId} value={t.userId}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => set({ q: e.target.value, page: '' })}
          placeholder="Search student or admission no."
          className={`${selectClass} w-full sm:w-72`}
        />
        <select
          value={sortBy}
          onChange={(e) => set({ sort: e.target.value === 'newest' ? '' : e.target.value, page: '' })}
          className={selectClass}
        >
          <option value="newest">Newest first</option>
          <option value="high">Highest percentage</option>
          <option value="low">Lowest percentage</option>
          <option value="name">Student name</option>
        </select>
        <button
          onClick={resetAll}
          className="rounded-lg border border-line bg-white px-3 py-2 text-sm hover:bg-page"
        >
          Reset
        </button>
        <span className="text-sm text-muted">{visible.length} records</span>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {!loading && !error && visible.length === 0 && <p className="mt-4 text-muted">No marks found.</p>}

      {rows.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-soft text-brand">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Exam</th>
                <th className="px-4 py-3">Marks</th>
                <th className="px-4 py-3">%</th>
                <th className="px-4 py-3">Result</th>
                <th className="px-4 py-3">Entered by</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m._id} className="border-t border-line">
                  <td className="px-4 py-3">
                    <p className="font-medium">{m.student?.name ?? '-'}</p>
                    <p className="text-xs text-muted">{m.student?.admissionNumber}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {m.schoolClass ? `Class ${m.schoolClass.grade}` : '-'}
                  </td>
                  <td className="px-4 py-3">{m.subject?.name ?? '-'}</td>
                  <td className="whitespace-nowrap px-4 py-3">{m.examName}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {editingId === m._id ? (
                      <span className="flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          max={m.maxMarks}
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="w-20 rounded-lg border border-line px-2 py-1 text-sm"
                        />
                        / {m.maxMarks}
                      </span>
                    ) : (
                      `${m.marksObtained} / ${m.maxMarks}`
                    )}
                  </td>
                  <td className={`whitespace-nowrap px-4 py-3 font-medium ${percentClass(m.percentage)}`}>
                    {m.percentage}%
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        m.percentage >= PASS_PERCENT ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {m.percentage >= PASS_PERCENT ? 'Pass' : 'Fail'}
                    </span>
                  </td>
                  <td className="px-4 py-3">{m.markedBy?.name ?? m.markedBy?.uid ?? '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3 text-xs">
                      {editingId === m._id ? (
                        <>
                          <button onClick={() => saveEdit(m)} className="text-sky-main hover:underline">
                            Save
                          </button>
                          <button onClick={() => setEditingId('')} className="text-muted hover:underline">
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => startEdit(m)} className="text-sky-main hover:underline">
                            Edit
                          </button>
                          <button onClick={() => handleDelete(m)} className="text-red-600 hover:underline">
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {visible.length > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <button
            onClick={() => goToPage(safePage - 1)}
            disabled={safePage <= 1}
            className="rounded-lg border border-line bg-white px-4 py-2 hover:bg-page disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-muted">
            Page {safePage} of {pageCount}
          </span>
          <button
            onClick={() => goToPage(safePage + 1)}
            disabled={safePage >= pageCount}
            className="rounded-lg border border-line bg-white px-4 py-2 hover:bg-page disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}