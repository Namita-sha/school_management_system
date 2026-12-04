import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { submitAdmission } from '../services/admissionApi';

const emptyForm = {
  studentName: '',
  dateOfBirth: '',
  classApplied: '',
  guardianName: '',
  phone: '',
  address: '',
};

const today = new Date().toISOString().split('T')[0];

const inputClass =
  'w-full rounded-lg border border-line px-3 py-2 outline-none focus:border-brand';
const labelClass = 'mb-1 block text-sm text-muted';

export default function AdmissionFormPage() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await submitAdmission({ ...form, classApplied: Number(form.classApplied) });
      setSubmitted(true);
      setForm(emptyForm);
    } catch (err) {
      setError(
        isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-4 rounded-lg border border-line bg-white p-6 text-center shadow-sm">
          <h1 className="font-serif text-2xl text-brand">Application received</h1>
          <p className="text-sm text-muted">
            Thank you. The school office will review your application. If it is approved, you will be given the
            student's login details.
          </p>
          <div className="flex justify-center gap-3">
            <Link to="/" className="rounded-lg border border-line px-4 py-2 text-sm text-brand">
              Back to home
            </Link>
            <button
              onClick={() => setSubmitted(false)}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-brand-dark"
            >
              Submit another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-4 rounded-lg border border-line bg-white p-6 shadow-sm"
      >
        <h1 className="font-serif text-2xl text-brand">Admission Form</h1>

        <div>
          <label className={labelClass}>Student name</label>
          <input name="studentName" value={form.studentName} onChange={handleChange} required className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>Date of birth</label>
          <input
            type="date"
            name="dateOfBirth"
            value={form.dateOfBirth}
            onChange={handleChange}
            max={today}
            required
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Class applying for</label>
          <select name="classApplied" value={form.classApplied} onChange={handleChange} required className={inputClass}>
            <option value="">Select a class</option>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((grade) => (
              <option key={grade} value={grade}>
                Class {grade}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Guardian name</label>
          <input name="guardianName" value={form.guardianName} onChange={handleChange} required className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>Phone</label>
          <input type="tel" name="phone" value={form.phone} onChange={handleChange} required className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>Address</label>
          <textarea name="address" value={form.address} onChange={handleChange} required rows={3} className={inputClass} />
        </div>

        {error && <p className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-accent px-4 py-2 font-medium text-brand-dark disabled:opacity-60"
        >
          {submitting ? 'Submitting...' : 'Submit application'}
        </button>
      </form>
    </div>
  );
}