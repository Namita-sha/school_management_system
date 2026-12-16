import { useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { createSubject, updateSubject } from '../services/subjectApi';
import type { Subject, SubjectForm, SubjectOptions } from '../types/subject';

interface Props {
  subject: Subject | null; // null = add mode
  options: SubjectOptions;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const inputClass =
  'w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-sky-main disabled:bg-page disabled:text-muted';

export default function SubjectFormModal({ subject, options, onClose, onSaved }: Props) {
  const isEdit = subject !== null;

  const [form, setForm] = useState<SubjectForm>({
    name: subject?.name ?? '',
    code: subject?.code ?? '',
    schoolClass: subject?.schoolClass?._id ?? '',
    teacher: subject?.teacher?._id ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.code.trim()) {
      setError('Name and code are required');
      return;
    }
    if (!isEdit && !form.schoolClass) {
      setError('Please choose a class');
      return;
    }

    setSaving(true);
    try {
      if (subject) {
        await updateSubject(subject._id, {
          name: form.name.trim(),
          code: form.code.trim(),
          teacher: form.teacher || null,
        });
        onSaved('Subject updated');
      } else {
        await createSubject({
          name: form.name.trim(),
          code: form.code.trim(),
          schoolClass: form.schoolClass,
          teacher: form.teacher || null,
        });
        onSaved('Subject added');
      }
    } catch (err) {
      setError(
        isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong'
      );
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
        <h2 className="font-display text-xl text-sky-deep">{isEdit ? 'Edit subject' : 'Add subject'}</h2>

        {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <div className="mt-4 space-y-3">
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Subject name (e.g. Mathematics)"
            className={inputClass}
          />
          <input
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            placeholder="Code (e.g. MATH-5)"
            className={inputClass}
          />
          <select
            value={form.schoolClass}
            onChange={(e) => setForm({ ...form, schoolClass: e.target.value })}
            disabled={isEdit}
            className={inputClass}
          >
            <option value="">Select class</option>
            {options.classes.map((c) => (
              <option key={c._id} value={c._id}>
                Class {c.grade}
              </option>
            ))}
          </select>
          <select
            value={form.teacher}
            onChange={(e) => setForm({ ...form, teacher: e.target.value })}
            className={inputClass}
          >
            <option value="">No teacher assigned</option>
            {options.teachers.map((t) => (
              <option key={t.userId} value={t.userId}>
                {t.name} ({t.employeeId})
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-line bg-white px-4 py-2 text-sm hover:bg-page"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-sky-main px-4 py-2 text-sm font-medium text-white hover:bg-sky-deep disabled:opacity-60"
          >
            {saving ? 'Saving...' : isEdit ? 'Update' : 'Add'}
          </button>
        </div>
      </form>
    </div>
  );
}