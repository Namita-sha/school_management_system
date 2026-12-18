import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyStudents } from '../services/teacherPortalApi';
import type { MyStudent } from '../types/teacherPortal';
import Pager from '../components/Pager';

const PAGE_SIZE = 10;

export default function MyStudentsPage() {
  const [students, setStudents] = useState<MyStudent[]>([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'admission'>('name');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    getMyStudents()
      .then((list) => {
        if (!cancelled) setStudents(list);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load students');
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
    const list = students.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.admissionNumber.toLowerCase().includes(q) ||
        s.guardianName.toLowerCase().includes(q)
    );
    const dir = order === 'asc' ? 1 : -1;
    list.sort((a, b) =>
      sortBy === 'admission'
        ? dir * a.admissionNumber.localeCompare(b.admissionNumber, undefined, { numeric: true })
        : dir * a.name.localeCompare(b.name)
    );
    return list;
  }, [students, search, sortBy, order]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      <h1 className="font-display text-2xl text-sky-deep">My students</h1>

      <input
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        placeholder="Search name, admission no. or guardian"
        className="mt-4 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-sky-main sm:w-80"
      />
      <div className="mt-3 flex flex-wrap gap-3">
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'name' | 'admission')}
          className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
        >
          <option value="name">Sort by name</option>
          <option value="admission">Sort by admission no.</option>
        </select>
        <select
          value={order}
          onChange={(e) => setOrder(e.target.value as 'asc' | 'desc')}
          className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {!loading && !error && students.length === 0 && (
        <p className="mt-4 text-muted">You are not the class teacher of any class, so there are no students to show.</p>
      )}
      {!loading && students.length > 0 && filtered.length === 0 && <p className="mt-4 text-muted">No match.</p>}

      {rows.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-soft text-brand">
              <tr>
                <th className="px-4 py-3">Admission no.</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Guardian</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Marks</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s._id} className="border-t border-line">
                  <td className="whitespace-nowrap px-4 py-3">{s.admissionNumber}</td>
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="whitespace-nowrap px-4 py-3">{s.schoolClass ? `Class ${s.schoolClass.grade}` : '-'}</td>
                  <td className="px-4 py-3">{s.guardianName}</td>
                  <td className="whitespace-nowrap px-4 py-3">{s.phone}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {s.schoolClass ? (
                      <Link
                        to={`/teacher/marks?class=${s.schoolClass._id}&student=${s._id}`}
                        className="text-sky-main hover:text-sky-deep"
                      >
                        Enter marks
                      </Link>
                    ) : (
                      '-'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={safePage} pageCount={pageCount} total={filtered.length} label="students" onPage={setPage} />
    </div>
  );
}