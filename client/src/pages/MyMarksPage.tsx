import { useEffect, useMemo, useState } from 'react';
import { getMyMarks } from '../services/marksApi';
import type { MyMarks } from '../types/marks';
import Pager from '../components/Pager';
import useQueryState from '../hooks/useQueryState';

const PAGE_SIZE = 10;
const selectClass = 'rounded-lg border border-line bg-white px-3 py-2 text-sm';

export default function MyMarksPage() {
  const [data, setData] = useState<MyMarks | null>(null);
  const { get, set } = useQueryState();
const exam = get('exam');
const subject = get('subject');
const sortParam = get('sort');
const sortBy: 'subject' | 'exam' | 'high' | 'low' =
  sortParam === 'exam' || sortParam === 'high' || sortParam === 'low' ? sortParam : 'subject';
const page = Math.max(1, Number(get('page')) || 1);
const setPage = (n: number) => set({ page: n <= 1 ? '' : String(n) });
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

  const exams = useMemo(
    () => [...new Set((data?.marks ?? []).map((m) => m.examName))].sort(),
    [data]
  );

  const subjects = useMemo(() => {
    const map = new Map<string, string>();
    (data?.marks ?? []).forEach((m) => map.set(m.subject._id, m.subject.name));
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [data]);

    const rows = useMemo(() => {
    const list = (data?.marks ?? []).filter(
      (m) => (!exam || m.examName === exam) && (!subject || m.subject._id === subject)
    );
    if (sortBy === 'subject') list.sort((a, b) => a.subject.name.localeCompare(b.subject.name));
    if (sortBy === 'exam') list.sort((a, b) => a.examName.localeCompare(b.examName, undefined, { numeric: true }));
    if (sortBy === 'high') list.sort((a, b) => b.percentage - a.percentage);
    if (sortBy === 'low') list.sort((a, b) => a.percentage - b.percentage);
    return list;
  }, [data, exam, subject, sortBy]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const totalObtained = rows.reduce((sum, m) => sum + m.marksObtained, 0);
  const totalMax = rows.reduce((sum, m) => sum + m.maxMarks, 0);
  const percentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 1000) / 10 : 0;

  const cards = [
    { label: 'Results', value: String(rows.length) },
    { label: 'Marks obtained', value: String(totalObtained) },
    { label: 'Total marks', value: String(totalMax) },
    { label: 'Percentage', value: rows.length ? `${percentage}%` : '-' },
  ];

  return (
    <div>
      <h1 className="font-serif text-2xl text-brand">My Marks</h1>

      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {data && !error && (
        <>
          <div className="mt-4 flex flex-wrap gap-3">
            <select value={exam} onChange={(e) => set({ exam: e.target.value, page: '' })} className={selectClass}>
              <option value="">All exams</option>
              {exams.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            <select value={subject} onChange={(e) => set({ subject: e.target.value, page: '' })} className={selectClass}>
              <option value="">All subjects</option>
              {subjects.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
                        <select
              value={sortBy}
              onChange={(e) => set({ sort: e.target.value === 'subject' ? '' : e.target.value, page: '' })}
              className={selectClass}
            >
              <option value="subject">Sort by subject</option>
              <option value="exam">Sort by exam</option>
              <option value="high">Highest percentage</option>
              <option value="low">Lowest percentage</option>
            </select>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {cards.map((c) => (
              <div key={c.label} className="rounded-lg border border-line bg-white p-4">
                <p className="text-xs text-muted">{c.label}</p>
                <p className="mt-1 text-2xl font-semibold text-brand">{c.value}</p>
              </div>
            ))}
          </div>

          {rows.length === 0 ? (
            <p className="mt-4 text-muted">No marks found for this selection.</p>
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
                  {pageRows.map((m) => (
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
          <Pager page={safePage} pageCount={pageCount} total={rows.length} label="results" onPage={setPage} />
        </>
      )}
    </div>
  );
}