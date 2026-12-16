import { useEffect, useState } from 'react';
import { getMySubjects } from '../services/teacherPortalApi';
import type { MySubject } from '../types/teacherPortal';

export default function MySubjectsPage() {
  const [subjects, setSubjects] = useState<MySubject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  return (
    <div>
      <h1 className="font-display text-2xl text-sky-deep">My subjects</h1>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {!loading && !error && subjects.length === 0 && (
        <p className="mt-4 text-muted">No subjects have been assigned to you yet.</p>
      )}

      {subjects.length > 0 && (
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
              {subjects.map((s) => (
                <tr key={s._id} className="border-t border-line">
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="whitespace-nowrap px-4 py-3">{s.code}</td>
                  <td className="whitespace-nowrap px-4 py-3">{s.schoolClass ? `Class ${s.schoolClass.grade}` : '-'}</td>
                  <td className="px-4 py-3">{s.students}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}