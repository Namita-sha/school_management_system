import { useEffect, useState } from 'react';
import { getMyMarks } from '../services/marksApi';
import type { MyMarks } from '../types/marks';

export default function MyMarksPage() {
  const [data, setData] = useState<MyMarks | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setData(await getMyMarks());
      } catch {
        setError('Could not load your marks');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const cards = data
    ? [
        { label: 'Exams', value: String(data.summary.exams) },
        { label: 'Marks obtained', value: String(data.summary.totalObtained) },
        { label: 'Total marks', value: String(data.summary.totalMax) },
        { label: 'Percentage', value: `${data.summary.percentage}%` },
      ]
    : [];

  return (
    <div>
      <h1 className="font-serif text-2xl text-brand">My Marks</h1>

      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {data && !error && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {cards.map((c) => (
              <div key={c.label} className="rounded-lg border border-line bg-white p-4">
                <p className="text-xs text-muted">{c.label}</p>
                <p className="mt-1 text-2xl font-semibold text-brand">{c.value}</p>
              </div>
            ))}
          </div>

          {data.marks.length === 0 ? (
            <p className="mt-4 text-muted">No marks have been entered yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-soft text-brand">
                  <tr>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Exam</th>
                    <th className="px-4 py-3">Marks</th>
                    <th className="px-4 py-3">Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {data.marks.map((m) => (
                    <tr key={`${m.subject._id}-${m.examName}`} className="border-t border-line">
                      <td className="px-4 py-3">{m.subject.name}</td>
                      <td className="px-4 py-3">{m.examName}</td>
                      <td className="px-4 py-3">
                        {m.marksObtained} / {m.maxMarks}
                      </td>
                      <td className="px-4 py-3">{m.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
