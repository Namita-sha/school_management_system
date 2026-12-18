import { useEffect, useMemo, useState } from 'react';
import { getMyClassSubjects, type MyClassSubjects } from '../services/studentPortalApi';
import Pager from '../components/Pager';
import useQueryState from '../hooks/useQueryState';

const PAGE_SIZE = 10;
const inputClass =
  'rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-sky-main';

export default function StudentSubjectsPage() {
  const [data, setData] = useState<MyClassSubjects | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { get, set } = useQueryState();
const search = get('q');
const sortParam = get('sort');
const sortBy: 'name' | 'code' | 'teacher' =
sortParam === 'code' || sortParam === 'teacher' ? sortParam : 'name';
const order: 'asc' | 'desc' = get('order') === 'desc' ? 'desc' : 'asc';
const page = Math.max(1, Number(get('page')) || 1);
const setPage = (n: number) => set({ page: n <= 1 ? '' : String(n) });

  useEffect(() => {
    let cancelled = false;
    getMyClassSubjects()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load your subjects');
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
    const list = (data?.subjects ?? []).filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        (s.teacher ?? '').toLowerCase().includes(q)
    );
    const dir = order === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      if (sortBy === 'code') return dir * a.code.localeCompare(b.code, undefined, { numeric: true });
      if (sortBy === 'teacher') return dir * (a.teacher ?? '').localeCompare(b.teacher ?? '');
      return dir * a.name.localeCompare(b.name);
    });
    return list;
  }, [data, search, sortBy, order]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  return (
    <div>
      <h1 className="font-display text-2xl text-sky-deep">My subjects</h1>
      {data?.grade && <p className="mt-1 text-sm text-muted">Class {data.grade}</p>}
            <div className="mt-4 flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => set({ q: e.target.value, page: '' })}
          placeholder="Search subject, code or teacher"
          className={`${inputClass} w-full sm:w-64`}
        />
        <select value={sortBy} onChange={(e) => set({ sort: e.target.value === 'name' ? '' : e.target.value, page: '' })}>
          <option value="name">Sort by name</option>
          <option value="code">Sort by code</option>
          <option value="teacher">Sort by teacher</option>
        </select>
        <select value={order} onChange={(e) => set({ order: e.target.value === 'asc' ? '' : e.target.value, page: '' })}>
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {data && data.subjects.length === 0 && <p className="mt-4 text-muted">No subjects have been set up for your class yet.</p>}

      {data && rows.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-soft text-brand">
              <tr>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Teacher</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s._id} className="border-t border-line">
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="whitespace-nowrap px-4 py-3">{s.code}</td>
                  <td className="px-4 py-3">{s.teacher ?? <span className="text-muted">Not assigned</span>}</td>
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