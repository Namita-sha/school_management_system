import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ChangePasswordPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirm) {
      setError('New password and confirmation do not match');
      return;
    }

    setSubmitting(true);
    try {
      await api.patch('/auth/change-password', { currentPassword, newPassword });
      setSuccess(true);
      setTimeout(() => {
        logout();
        navigate('/', { replace: true });
      }, 1500);
    } catch (err) {
      setError(
        isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = 'w-full rounded-lg border border-line px-3 py-2 outline-none focus:border-brand';

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-lg border border-line bg-white p-6 shadow-sm"
      >
        <h1 className="font-serif text-2xl text-brand">Change Password</h1>

        <div>
          <label className="mb-1 block text-sm text-muted">Current password</label>
          <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted">New password</label>
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted">Confirm new password</label>
          <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass} />
        </div>

        {error && <p className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>}
        {success && (
          <p className="rounded-lg bg-green-100 px-3 py-2 text-sm text-green-800">
            Password changed. Please log in again.
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || success}
          className="w-full rounded-lg bg-accent px-4 py-2 font-medium text-brand-dark disabled:opacity-60"
        >
          {submitting ? 'Saving...' : 'Change password'}
        </button>
      </form>
    </div>
  );
}