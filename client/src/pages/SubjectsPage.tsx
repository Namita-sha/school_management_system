import { useEffect, useMemo, useState } from 'react';
import { isAxiosError } from 'axios';
import SubjectFormModal from '../components/SubjectFormModal';
import { deactivateSubject, getSubjectOptions, getSubjects } from '../services/subjectApi';
import type { Subject, SubjectOptions } from '../types/subject';

const inputClass =
  'rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-sky-main';

const errorText = (err: unknown) =>
  isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong';
const PAGE_SIZE = 10;
export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [options, setOptions] = useState<SubjectOptions | null>(null);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'code' | 'class'>('name');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState<{ subject: Subject | null } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getSubjects();
        if (!cancelled) setSubjects(data);
      } catch {
        if (!cancelled) setError('Could not load subjects');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Dropdown data for the form: loaded once when the page opens
  useEffect(() => {
    let cancelled = false;
    getSubjectOptions()
      .then((data) => {
        if (!cancelled) setOptions(data);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load classes and teachers');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const classOptions = useMemo(() => {
    const map = new Map<string, string | number>();
    subjects.forEach((s) => {
      if (s.schoolClass) map.set(s.schoolClass._id, s.schoolClass.grade);
    });
    return [...map.entries()].sort((a, b) =>
      String(a[1]).localeCompare(String(b[1]), undefined, { numeric: true })
    );
  }, [subjects]);
    const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = subjects.filter((s) => {
      const matchesText = !q || s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q);
      const matchesClass = !classFilter || s.schoolClass?._id === classFilter;
      return matchesText && matchesClass;
    });
    const dir = order === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      if (sortBy === 'code') return dir * a.code.localeCompare(b.code, undefined, { numeric: true });
      if (sortBy === 'class') {
        return dir * String(a.schoolClass?.grade ?? '').localeCompare(String(b.schoolClass?.grade ?? ''), undefined, { numeric: true });
      }
      return dir * a.name.localeCompare(b.name);
    });
    return list;
  }, [subjects, search, classFilter, sortBy, order]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleSaved = (text: string) => {
    setModal(null);
    setError('');
    setMessage(text);
    setReloadKey((k) => k + 1);
  };

  const handleDelete = async (s: Subject) => {
    if (!window.confirm(`Delete subject "${s.name}" (${s.code})?`)) return;
    setError('');
    setMessage('');
    try {
      await deactivateSubject(s._id);
      setMessage('Subject deleted');
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl text-sky-deep">Subjects</h1>
        <button
          onClick={() => {
            setMessage('');
            setModal({ subject: null });
          }}
          disabled={!options}
          className="rounded-md bg-sky-main px-4 py-2 text-sm font-medium text-white hover:bg-sky-deep disabled:opacity-60"
        >
          Add subject
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          value={search}
            onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search by name or code"
          className={`${inputClass} w-full sm:w-64`}
        />
        <select value={classFilter}           onChange={(e) => {
            setClassFilter(e.target.value);
            setPage(1);
          }} className={inputClass}>
          <option value="">All classes</option>
          {classOptions.map(([id, grade]) => (
            <option key={id} value={id}>
              Class {grade}
            </option>
          ))}
        </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'name' | 'code' | 'class')} className={inputClass}>
          <option value="name">Sort by name</option>
          <option value="code">Sort by code</option>
          <option value="class">Sort by class</option>
        </select>
        <select value={order} onChange={(e) => setOrder(e.target.value as 'asc' | 'desc')} className={inputClass}>
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</p>}

      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {!loading && !error && filtered.length === 0 && <p className="mt-4 text-muted">No subjects found.</p>}

      {filtered.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-soft text-brand">
              <tr>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Teacher</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s._id} className="border-t border-line">
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="whitespace-nowrap px-4 py-3">{s.code}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {s.schoolClass ? `Class ${s.schoolClass.grade}` : '-'}
                  </td>
                  <td className="px-4 py-3">
                    {s.teacher ? (
                      (s.teacher.name ?? s.teacher.uid)
                    ) : (
                      <span className="text-muted">Not assigned</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3 text-xs">
                      <button
                        onClick={() => {
                          setMessage('');
                          setModal({ subject: s });
                        }}
                        disabled={!options}
                        className="text-sky-main hover:underline disabled:opacity-60"
                      >
                        Edit
                      </button>
                      <button onClick={() => handleDelete(s)} className="text-red-600 hover:underline">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {filtered.length > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-between text-sm text-muted">
          <span>{filtered.length} subjects</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPage(safePage - 1)}
              disabled={safePage <= 1}
              className="rounded-lg border border-line bg-white px-3 py-1.5 disabled:opacity-40"
            >
              Previous
            </button>
            <span>
              Page {safePage} of {pageCount}
            </span>
            <button
              onClick={() => setPage(safePage + 1)}
              disabled={safePage >= pageCount}
              className="rounded-lg border border-line bg-white px-3 py-1.5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
      {modal && options && (
        <SubjectFormModal
          subject={modal.subject}
          options={options}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}