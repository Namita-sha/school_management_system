import { useState } from 'react';
import type { FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { addTeacher } from '../services/teacherApi';

interface AddTeacherFormProps {
  onSaved: () => void;
  onCancel: () => void;
}

export default function AddTeacherForm({ onSaved, onCancel }: AddTeacherFormProps) {
  const [employeeId, setEmployeeId] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await addTeacher({ employeeId, name, department, phone, password });
      onSaved();
    } catch (err) {
      if (isAxiosError(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Could not add teacher');
      }
    } finally {
      setSaving(false);
    }
  };

  const inputClass = 'w-full rounded-lg border border-line px-3 py-2 text-sm';

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3 rounded-lg border border-line bg-white p-4">
      <h2 className="font-serif text-lg text-brand">Add Teacher</h2>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <input className={inputClass} placeholder="Employee ID" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} required />
      <input className={inputClass} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
      <input className={inputClass} placeholder="Department" value={department} onChange={(e) => setDepartment(e.target.value)} required />
      <input className={inputClass} placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
      <input className={inputClass} type="password" placeholder="First password (min 8 characters)" value={password} onChange={(e) => setPassword(e.target.value)} required />

      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-brand-dark disabled:opacity-50">
          {saving ? 'Saving...' : 'Save'}
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg border border-line px-4 py-2 text-sm">
          Cancel
        </button>
      </div>
    </form>
  );
}