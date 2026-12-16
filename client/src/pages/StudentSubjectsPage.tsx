import { useEffect, useState } from 'react';
import { getMyClassSubjects, type MyClassSubjects } from '../services/studentPortalApi';

export default function StudentSubjectsPage() {
  const [data, setData] = useState<MyClassSubjects | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  return (
    <div>
      <h1 className="font-display text-2xl text-sky-deep">My subjects</h1>
      {data?.grade && <p className="mt-1 text-sm text-muted">Class {data.grade}</p>}

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {data && data.subjects.length === 0 && <p className="mt-4 text-muted">No subjects have been set up for your class yet.</p>}

      {data && data.subjects.length > 0 && (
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
              {data.subjects.map((s) => (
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
    </div>
  );
}