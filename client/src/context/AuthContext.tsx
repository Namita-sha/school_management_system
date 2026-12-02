//has four things user,loading,login,logout
import { createContext, useContext, useEffect, useState,type ReactNode } from "react";
import api, {TOKEN_KEY} from "../services/api";
import type { AuthUser,LoginResponse ,Role } from "../types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (uid: string, password: string, portal: Role) => Promise<AuthUser>;
  logout: () => void;
}
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    api
    .get<{user:AuthUser}>("/auth/me")
    .then((res) => setUser(res.data.user))
    .catch(() => localStorage.removeItem(TOKEN_KEY))
    .finally(() => setLoading(false));
  }, []);

  const login = async (uid: string, password: string ,portal:Role) => {
    const res = await api.post<LoginResponse>("/auth/login", { uid, password, portal });
    localStorage.setItem(TOKEN_KEY, res.data.token);
    setUser(res.data.user);
    return res.data.user;
    };

    const logout = () => {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
    };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
    const ctx = useContext(AuthContext);
    if(!ctx) throw new Error("useAuth must be used within an AuthProvider");
    return ctx;
}
