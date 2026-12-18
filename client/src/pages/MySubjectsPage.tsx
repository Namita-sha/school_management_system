import { useEffect, useMemo, useState } from 'react';
import { getMySubjects } from '../services/teacherPortalApi';
import type { MySubject } from '../types/teacherPortal';
import Pager from '../components/Pager';

const PAGE_SIZE = 10;
const inputClass =
  'rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-sky-main';

export default function MySubjectsPage() {
  const [subjects, setSubjects] = useState<MySubject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'code' | 'class'>('name');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    getMySubjects()
      .then((list) => {
        if (!cancelled) setSubjects(list);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load subjects');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = subjects.filter(
      (s) => !q || s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)
    );
    const dir = order === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      if (sortBy === 'code') return dir * a.code.localeCompare(b.code, undefined, { numeric: true });
      if (sortBy === 'class') {
        return (
          dir *
          String(a.schoolClass?.grade ?? '').localeCompare(String(b.schoolClass?.grade ?? ''), undefined, {
            numeric: true,
          })
        );
      }
      return dir * a.name.localeCompare(b.name);
    });
    return list;
  }, [subjects, search, sortBy, order]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      <h1 className="font-display text-2xl text-sky-deep">My subjects</h1>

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
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'name' | 'code' | 'class')}
          className={inputClass}
        >
          <option value="name">Sort by name</option>
          <option value="code">Sort by code</option>
          <option value="class">Sort by class</option>
        </select>
        <select
          value={order}
          onChange={(e) => setOrder(e.target.value as 'asc' | 'desc')}
          className={inputClass}
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {!loading && !error && subjects.length === 0 && (
        <p className="mt-4 text-muted">No subjects have been assigned to you yet.</p>
      )}
      {!loading && subjects.length > 0 && filtered.length === 0 && <p className="mt-4 text-muted">No match.</p>}

      {rows.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-soft text-brand">
              <tr>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Students</th>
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
                  <td className="px-4 py-3">{s.students}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pager page={safePage} pageCount={pageCount} total={filtered.length} label="subjects" onPage={setPage} />
    </div>
  );
}