import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Role = "admin" | "user" | null;

interface AuthUser {
  username: string;
  role: Role;
}

interface AuthContextType {
  user: AuthUser | null;
  login: (username: string, password: string, role: Role) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const ADMIN_CREDS = { username: "admin", password: "admin123" };
const USER_PASSWORD = "user123";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const stored = localStorage.getItem("citybus_auth");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem("citybus_auth", JSON.stringify(user));
    } else {
      localStorage.removeItem("citybus_auth");
    }
  }, [user]);

  const login = (username: string, password: string, role: Role): boolean => {
    if (role === "admin") {
      if (username === ADMIN_CREDS.username && password === ADMIN_CREDS.password) {
        setUser({ username, role: "admin" });
        return true;
      }
      return false;
    } else {
      if (username.trim().length >= 3 && password === USER_PASSWORD) {
        setUser({ username, role: "user" });
        return true;
      }
      return false;
    }
  };

  const logout = () => setUser(null);

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
