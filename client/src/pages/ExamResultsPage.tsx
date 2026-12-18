import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { getClasses } from '../services/studentApi';
import { getClassResults, getExamNames } from '../services/marksReportApi';
import type { ClassResults } from '../types/marksReport';
import useQueryState from '../hooks/useQueryState';

const selectClass =
  'rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-sky-main';

const errorText = (err: unknown) =>
  isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong';

interface ClassChoice {
  _id: string;
  grade: number | string;
}
export default function ExamResultsPage({ fixedClasses }: { fixedClasses?: ClassChoice[] }) {
  const { get, set } = useQueryState();
  const useUrl = !fixedClasses; // embedded copies keep local state so they don't fight the host page's address

  const [classes, setClasses] = useState<ClassChoice[]>(fixedClasses ?? []);
  const [exams, setExams] = useState<string[]>([]);
  const [localClass, setLocalClass] = useState(fixedClasses?.length === 1 ? fixedClasses[0]._id : '');
  const [localExam, setLocalExam] = useState('');
  const [results, setResults] = useState<ClassResults | null>(null);

  const classId = useUrl ? get('class') : localClass;
  const examName = useUrl ? get('exam') : localExam;
  const setClassId = (value: string) => (useUrl ? set({ class: value }) : setLocalClass(value));
  const setExamName = (value: string) => (useUrl ? set({ exam: value }) : setLocalExam(value));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([fixedClasses ? Promise.resolve(fixedClasses) : getClasses(), getExamNames()])
      .then(([classList, examList]) => {
        if (cancelled) return;
        setClasses(classList);
        setExams(examList);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load classes and exams');
      });
    return () => {
      cancelled = true;
    };
  }, [fixedClasses]);

  useEffect(() => {
    if (!classId || !examName) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      setResults(null);
      try {
        const data = await getClassResults(classId, examName);
        if (!cancelled) setResults(data);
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
  }, [classId, examName]);

  const ready = Boolean(classId && examName);
  const shown = ready ? results : null;

  return (
    <div>
    {!fixedClasses && <h1 className="font-display text-2xl text-sky-deep">Exam results</h1>}
      <div className="mt-4 flex flex-wrap gap-3">
        <select value={classId} onChange={(e) => setClassId(e.target.value)} className={selectClass}>
          <option value="">Select class</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>
              Class {c.grade}
            </option>
          ))}
        </select>
        <select value={examName} onChange={(e) => setExamName(e.target.value)} className={selectClass}>
          <option value="">Select exam</option>
          {exams.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {!ready && !error && <p className="mt-4 text-muted">Choose a class and an exam to see the results.</p>}
      {ready && loading && <p className="mt-4 text-muted">Loading...</p>}

      {shown && shown.students.length === 0 && (
        <p className="mt-4 text-muted">
          No marks have been entered for Class {shown.grade} in {shown.examName}.
        </p>
      )}

      {shown && shown.students.length > 0 && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
            {[
              { label: 'Students', value: String(shown.summary.students) },
              { label: 'Class average', value: `${shown.summary.classAverage}%` },
              { label: 'Highest', value: `${shown.summary.highest}%` },
              { label: 'Lowest', value: `${shown.summary.lowest}%` },
              { label: `Passed (${shown.passPercent}%+)`, value: `${shown.summary.passed}/${shown.summary.students}` },
            ].map((card) => (
              <div key={card.label} className="rounded-xl border border-line bg-white p-5">
                <p className="font-display text-3xl text-sky-main">{card.value}</p>
                <p className="mt-1 text-sm text-muted">{card.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 overflow-x-auto rounded-lg border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-soft text-brand">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Student</th>
                  {shown.subjects.map((sub) => (
                    <th key={sub._id} className="whitespace-nowrap px-4 py-3">
                      {sub.name}
                    </th>
                  ))}
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">%</th>
                  <th className="px-4 py-3">Result</th>
                </tr>
              </thead>
              <tbody>
                {shown.students.map((st) => (
                  <tr key={st._id} className="border-t border-line">
                    <td className={`px-4 py-3 ${st.rank <= 3 ? 'font-semibold text-sky-deep' : ''}`}>{st.rank}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{st.name}</p>
                      <p className="text-xs text-muted">{st.admissionNumber}</p>
                    </td>
                    {shown.subjects.map((sub) => {
                      const score = st.scores[sub._id];
                      return (
                        <td key={sub._id} className="whitespace-nowrap px-4 py-3">
                          {score ? `${score.obtained}/${score.max}` : '-'}
                        </td>
                      );
                    })}
                    <td className="whitespace-nowrap px-4 py-3">
                      {st.totalObtained}/{st.totalMax}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium">{st.percentage}%</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          st.result === 'pass' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {st.result}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-line bg-page font-medium">
                  <td className="px-4 py-3" colSpan={2}>
                    Class average
                  </td>
                  {shown.subjects.map((sub) => (
                    <td key={sub._id} className="whitespace-nowrap px-4 py-3">
                      {sub.average}%
                    </td>
                  ))}
                  <td className="px-4 py-3" />
                  <td className="whitespace-nowrap px-4 py-3">{shown.summary.classAverage}%</td>
                  <td className="px-4 py-3" />
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
}