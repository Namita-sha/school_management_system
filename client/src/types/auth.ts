export type Role = 'principal' | 'teacher' | 'student';

export interface AuthUser { //AuthUser describes what login and /me return for a user.
  id: string;
  uid: string;
  role: Role;
  mustChangePassword: boolean;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}