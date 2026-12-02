import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types/auth';

const portals: Record<Role, { title: string; uidLabel: string }> = { //type meaning object with exactly one entry per role
  student: { title: 'Student Login', uidLabel: 'Student UID' },
  teacher: { title: 'Teacher Login', uidLabel: 'Teacher UID' },
  principal: { title: 'Principal Login', uidLabel: 'Principal UID' },
};

export default function LoginPage() {
  const { portal } = useParams();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [uid, setUid] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!portal || !(portal in portals)) return <Navigate to="/" replace />;
  const role = portal as Role; //portal as Role tells TypeScript I checked it, trust me
  const config = portals[role];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(uid, password, role);
      navigate(user.mustChangePassword ? '/change-password' : `/${user.role}`, { replace: true });
    } catch (err) {
      setError(
        isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong'
      );
    } finally {
      setSubmitting(false);//re-enables teh btn
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-lg border border-line bg-white p-6 shadow-sm"
      >
        <h1 className="font-serif text-2xl text-brand">{config.title}</h1>

        <div>
          <label className="mb-1 block text-sm text-muted">{config.uidLabel}</label>
          <input
            value={uid}
            onChange={(e) => setUid(e.target.value)}
            className="w-full rounded-lg border border-line px-3 py-2 outline-none focus:border-brand"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-muted">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-line px-3 py-2 outline-none focus:border-brand"
          />
        </div>

        {error && <p className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>}

        <button
          type="submit"
          disabled={submitting} //stops double clicks
          className="w-full rounded-lg bg-accent px-4 py-2 font-medium text-brand-dark disabled:opacity-60"
        >
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}