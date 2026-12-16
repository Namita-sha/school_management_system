import { useEffect, useMemo, useState } from 'react';
import { getMyStudents } from '../services/teacherPortalApi';
import type { MyStudent } from '../types/teacherPortal';

export default function MyStudentsPage() {
  const [students, setStudents] = useState<MyStudent[]>([]);
  const [search, setSearch] = useState('');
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
    return students.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.admissionNumber.toLowerCase().includes(q) ||
        s.guardianName.toLowerCase().includes(q)
    );
  }, [students, search]);

  return (
    <div>
      <h1 className="font-display text-2xl text-sky-deep">My students</h1>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search name, admission no. or guardian"
        className="mt-4 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-sky-main sm:w-80"
      />

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {!loading && !error && students.length === 0 && (
        <p className="mt-4 text-muted">You are not the class teacher of any class, so there are no students to show.</p>
      )}
      {!loading && students.length > 0 && filtered.length === 0 && <p className="mt-4 text-muted">No match.</p>}

      {filtered.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-soft text-brand">
              <tr>
                <th className="px-4 py-3">Admission no.</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Guardian</th>
                <th className="px-4 py-3">Phone</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s._id} className="border-t border-line">
                  <td className="whitespace-nowrap px-4 py-3">{s.admissionNumber}</td>
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="whitespace-nowrap px-4 py-3">{s.schoolClass ? `Class ${s.schoolClass.grade}` : '-'}</td>
                  <td className="px-4 py-3">{s.guardianName}</td>
                  <td className="whitespace-nowrap px-4 py-3">{s.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}