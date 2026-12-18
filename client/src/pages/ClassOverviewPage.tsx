import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import StatCards from '../components/attendanceReports/StatCards';
import { getClassDetail, getClassOverview, setClassTeacher } from '../services/classOverviewApi';
import type { ClassDetail, ClassOverview } from '../types/classOverview';

const selectClass =
  'rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-sky-main';

const errorText = (err: unknown) =>
  isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong';

export default function ClassOverviewPage() {
  const [overview, setOverview] = useState<ClassOverview | null>(null);
  const { grade } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<ClassDetail | null>(null);
  const [teacherChoice, setTeacherChoice] = useState('');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const selectedId = overview?.classes.find((c) => String(c.grade) === grade)?._id ?? '';
  useEffect(() => {
    let cancelled = false;
    getClassOverview()
      .then((data) => {
        if (cancelled) return;
        setOverview(data);
        if (!data.classes.some((c) => String(c.grade) === grade)) {
  navigate(`/principal/classes/${data.classes[0]?.grade}`, { replace: true });
}
      })
      .catch(() => {
        if (!cancelled) setError('Could not load classes');
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const data = await getClassDetail(selectedId);
        if (cancelled) return;
        setDetail(data);
        setTeacherChoice(data.classTeacher?._id ?? '');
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
  }, [selectedId, reloadKey]);

  const handleSelect = (gradeValue: number | string) => {
  setMessage('');
  setError('');
  navigate(`/principal/classes/${gradeValue}`);
};

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await setClassTeacher(selectedId, teacherChoice || null);
      setMessage('Class teacher updated');
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  };
  const shown = detail && detail._id === selectedId ? detail : null;

  return (
    <div>
      <h1 className="font-display text-2xl text-sky-deep">Classes</h1>

      <div className="mt-4 flex gap-1 overflow-x-auto border-b border-line">
        {overview?.classes.map((c) => (
          <button
            key={c._id}
            onClick={() => handleSelect(c.grade)}
            className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
              selectedId === c._id
                ? 'border-sky-main text-sky-deep'
                : 'border-transparent text-muted hover:text-sky-deep'
            }`}
          >
            Class {c.grade}
          </button>
        ))}
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      {loading && !shown && <p className="mt-4 text-muted">Loading...</p>}

      {shown && overview && (
        <>
          <StatCards
            cards={[
              { label: 'Class', value: String(shown.grade) },
              { label: 'Students', value: String(shown.students.length) },
              { label: 'Subjects', value: String(shown.subjects.length) },
              { label: 'Class teacher', value: shown.classTeacher?.name ?? 'Not assigned' },
            ]}
          />

          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white p-4">
            <span className="text-sm font-medium">Class teacher</span>
            <select value={teacherChoice} onChange={(e) => setTeacherChoice(e.target.value)} className={selectClass}>
              <option value="">No class teacher</option>
              {overview.teachers.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name} ({t.employeeId})
                </option>
              ))}
            </select>
            <button
              onClick={handleSave}
              disabled={saving || teacherChoice === (shown.classTeacher?._id ?? '')}
              className="rounded-md bg-sky-main px-4 py-2 text-sm font-medium text-white hover:bg-sky-deep disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>

          <h2 className="mt-8 font-display text-lg text-sky-deep">Subjects</h2>
          {shown.subjects.length === 0 ? (
            <p className="mt-2 text-muted">No subjects in this class yet.</p>
          ) : (
            <div className="mt-2 overflow-x-auto rounded-lg border border-line bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-soft text-brand">
                  <tr>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Teacher</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.subjects.map((s) => (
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

          <h2 className="mt-8 font-display text-lg text-sky-deep">Students</h2>
          {shown.students.length === 0 ? (
            <p className="mt-2 text-muted">No students in this class yet.</p>
          ) : (
            <div className="mt-2 overflow-x-auto rounded-lg border border-line bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-soft text-brand">
                  <tr>
                    <th className="px-4 py-3">Admission no.</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Guardian</th>
                    <th className="px-4 py-3">Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.students.map((s) => (
                    <tr key={s._id} className="border-t border-line">
                      <td className="whitespace-nowrap px-4 py-3">{s.admissionNumber}</td>
                      <td className="px-4 py-3 font-medium">{s.name}</td>
                      <td className="px-4 py-3">{s.guardianName}</td>
                      <td className="whitespace-nowrap px-4 py-3">{s.phone}</td>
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