import type { Role } from '../types/auth';

const ROLES: Role[] = ['principal', 'teacher', 'student'];

// '/teacher/marks' -> 'teacher'; '/' or '/login/x' -> null
export function roleFromPath(path: string): Role | null {
  const first = path.split('/')[1];
  return ROLES.find((r) => r === first) ?? null;
}

// Where to send someone whose session is gone
export function loginUrlFor(path: string): string {
  const role = roleFromPath(path);
  if (!role) return '/';
  return `/login/${role}?next=${encodeURIComponent(path)}`;
}

// Only allow a return path that is inside this role's own area
export function safeReturnPath(next: string | null, role: Role): string {
  const home = `/${role}`;
  if (!next) return home;
  const ok =
    next === home || next.startsWith(`${home}/`) || next.startsWith(`${home}?`);
  return ok ? next : home;
}