import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { submitAdmission } from '../services/admissionApi';
import useDocumentTitle from '../hooks/useDocumentTitle';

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
  'w-full rounded-md border border-sky-bright/40 bg-white/60 px-3 py-2 outline-none focus:border-sky-main';
const labelClass = 'mb-1 block text-sm text-ink';

export default function AdmissionFormPage() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  useDocumentTitle('Apply for admission');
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
            <div className="relative flex items-center justify-center overflow-hidden px-4 py-12">
        <img src="/images/login.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-sky-deep/10" />
        <div className="relative w-full max-w-md space-y-4 rounded-xl border border-white/40 bg-white/60 p-8 text-center shadow-lg backdrop-blur-sm">
          <h1 className="font-display text-2xl text-sky-deep">Application received</h1>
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
      <div className="relative flex items-center justify-center overflow-hidden px-4 py-12">
      <img src="/images/login.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-sky-deep/10" />
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-md space-y-4 rounded-xl border border-white/40 bg-white/50 p-8 shadow-lg backdrop-blur-sm"
      >
        <h1 className="font-display text-2xl text-sky-deep">Admission Form</h1>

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
          className="w-full rounded-md bg-sky-main px-4 py-2 font-medium text-white transition-colors hover:bg-sky-deep disabled:opacity-60"
        >
          {submitting ? 'Submitting...' : 'Submit application'}
        </button>
      </form>
    </div>
  );
}