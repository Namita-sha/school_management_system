import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';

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

  const inputClass = 'w-full rounded-md border border-sky-bright/40 bg-white/40 px-3 py-2 outline-none focus:border-sky-main';
  useDocumentTitle('Change password');
  return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-4">
      <img src="/images/login.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-sky-deep/10" />
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-sm space-y-4 rounded-xl border border-white/40 bg-white/30 p-8 shadow-lg backdrop-blur-sm"
      >
        <h1 className="font-display text-2xl text-sky-deep">Change Password</h1>

        <div>
          <label className="mb-1 block text-sm text-black">Current password</label>
          <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-black">New password</label>
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-black">Confirm new password</label>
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
          className="w-full rounded-md bg-sky-main px-4 py-2 font-medium text-white transition-colors hover:bg-sky-deep disabled:opacity-60"
        >
          {submitting ? 'Saving...' : 'Change password'}
        </button>
      </form>
    </div>
  );
}