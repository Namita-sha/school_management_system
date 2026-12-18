import { useState, type FormEvent } from 'react';
import {Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types/auth';
import { safeReturnPath } from '../utils/returnPath';
import useDocumentTitle from '../hooks/useDocumentTitle';

const portals: Record<Role, { title: string; uidLabel: string }> = { //type meaning object with exactly one entry per role
  student: { title: 'Student Login', uidLabel: 'Student UID' },
  teacher: { title: 'Teacher Login', uidLabel: 'Teacher UID' },
  principal: { title: 'Principal Login', uidLabel: 'Principal UID' },
};

export default function LoginPage() {
  const { portal } = useParams();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [uid, setUid] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  useDocumentTitle(
  portal && portal in portals ? portals[portal as Role].title : 'Login'
 );
  if (!portal || !(portal in portals)) return <Navigate to="/" replace />;
  const role = portal as Role; 
  const config = portals[role];

    const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(uid, password, role);
      navigate(
        user.mustChangePassword
          ? '/change-password'
          : safeReturnPath(searchParams.get('next'), user.role),
        { replace: true }
      );
    } catch (err) {
      setError(
        isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong'
      );
    } finally {
      setSubmitting(false); 
    }
  };

  return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-4">
            <img src="/images/login.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-white/10" />
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-sm space-y-4 rounded-xl border border-white/40 bg-white/10 p-8 shadow-lg backdrop-blur-sm"
      >
        <h1 className="font-display text-2xl text-sky-deep">{config.title}</h1>

        <div>
          <label className="mb-1 block text-sm text-sky-deep">{config.uidLabel}</label>
          <input
            value={uid}
            onChange={(e) => setUid(e.target.value)}
            className="w-full rounded-md border border-sky-bright/40 bg-white/20 px-3 py-2 outline-none focus:border-sky-main"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-sky-deep">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-sky-bright/40 bg-white/40 px-3 py-2 outline-none focus:border-sky-main"
          />
        </div>

        {error && <p className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>}

        <button
          type="submit"
          disabled={submitting} //stops double clicks
          className="w-full rounded-md bg-sky-main px-4 py-2 font-medium text-white transition-colors hover:bg-sky-deep disabled:opacity-60"
        >
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
          <Link to="/login" className="block text-center text-sm text-sky-deep hover:text-sky-main">
          Choose another portal
        </Link>
      </form>
    </div>
  );
}