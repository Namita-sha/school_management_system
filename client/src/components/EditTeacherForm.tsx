import { useState } from 'react';
import type { FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { editTeacher } from '../services/teacherApi';
import type { Teacher } from '../types/teacher';

interface EditTeacherFormProps {
  teacher: Teacher;
  onSaved: () => void;
  onCancel: () => void;
}

export default function EditTeacherForm({ teacher, onSaved, onCancel }: EditTeacherFormProps) {
  const [name, setName] = useState(teacher.name);
  const [department, setDepartment] = useState(teacher.department);
  const [phone, setPhone] = useState(teacher.phone);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await editTeacher(teacher._id, { name, department, phone });
      onSaved();
    } catch (err) {
      if (isAxiosError(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Could not update teacher');
      }
    } finally {
      setSaving(false);
    }
  };

  const inputClass = 'w-full rounded-lg border border-line px-3 py-2 text-sm';

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3 rounded-lg border border-line bg-white p-4">
      <h2 className="font-serif text-lg text-brand">Edit Teacher</h2>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <input className={`${inputClass} bg-page text-muted`} value={teacher.employeeId} disabled />
      <input className={inputClass} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
      <input className={inputClass} placeholder="Department" value={department} onChange={(e) => setDepartment(e.target.value)} required />
      <input className={inputClass} placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />

      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-brand-dark disabled:opacity-50">
          {saving ? 'Saving...' : 'Save changes'}
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg border border-line px-4 py-2 text-sm">
          Cancel
        </button>
      </div>
    </form>
  );
}