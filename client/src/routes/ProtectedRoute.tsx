import { useRef } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types/auth';
import { loginUrlFor } from '../utils/returnPath';

export default function ProtectedRoute({ allowedRole }: { allowedRole: Role }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const hadUser = useRef(false);

  if (user) hadUser.current = true;

  if (loading) return <div className="p-8">Checking login...</div>;

  if (!user) {
   
    if (hadUser.current) return <Navigate to="/" replace />;
    return <Navigate to={loginUrlFor(location.pathname + location.search)} replace />;
  }

  if (user.role !== allowedRole) return <Navigate to={`/${user.role}`} replace />;

  if (user.mustChangePassword && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />;
  }
  return <Outlet />;
}