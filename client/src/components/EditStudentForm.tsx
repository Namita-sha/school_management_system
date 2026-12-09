import { useState } from 'react';
import type { FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { editStudent } from '../services/studentApi';
import type { Student } from '../types/student';

interface EditStudentFormProps {
  student: Student;
  onSaved: () => void;
  onCancel: () => void;
}

export default function EditStudentForm({ student, onSaved, onCancel }: EditStudentFormProps) {
  const [name, setName] = useState(student.name);
  const [guardianName, setGuardianName] = useState(student.guardianName);
  const [phone, setPhone] = useState(student.phone);
  const [address, setAddress] = useState(student.address);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await editStudent(student._id, { name, guardianName, phone, address });
      onSaved();
    } catch (err) {
      if (isAxiosError(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Could not update student');
      }
    } finally {
      setSaving(false);
    }
  };

  const inputClass = 'w-full rounded-lg border border-line px-3 py-2 text-sm';
  const lockedClass = `${inputClass} bg-page text-muted`;

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3 rounded-lg border border-line bg-white p-4">
      <h2 className="font-serif text-lg text-brand">Edit Student</h2>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <input className={lockedClass} value={student.admissionNumber} disabled />
      <input className={lockedClass} value={`Class ${student.schoolClass.grade}`} disabled />
      <input className={inputClass} placeholder="Student name" value={name} onChange={(e) => setName(e.target.value)} required />
      <input className={inputClass} placeholder="Guardian name" value={guardianName} onChange={(e) => setGuardianName(e.target.value)} required />
      <input className={inputClass} placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
      <textarea className={inputClass} placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} required rows={3} />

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