import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import * as SecureStore from "expo-secure-store";
import { login as apiLogin } from "./api";
import type { AdminRole } from "./types";

const TOKEN_KEY = "admin_token";
const ROLE_KEY = "admin_role";

type AuthContextValue = {
  token: string | null;
  role: AdminRole | null;
  loading: boolean;
  login: (password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<AdminRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [storedToken, storedRole] = await Promise.all([
          SecureStore.getItemAsync(TOKEN_KEY),
          SecureStore.getItemAsync(ROLE_KEY),
        ]);
        if (storedToken && storedRole) {
          setToken(storedToken);
          setRole(storedRole as AdminRole);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      role,
      loading,
      async login(password: string) {
        const result = await apiLogin(password);
        await Promise.all([
          SecureStore.setItemAsync(TOKEN_KEY, result.token),
          SecureStore.setItemAsync(ROLE_KEY, result.role),
        ]);
        setToken(result.token);
        setRole(result.role);
      },
      async logout() {
        await Promise.all([
          SecureStore.deleteItemAsync(TOKEN_KEY),
          SecureStore.deleteItemAsync(ROLE_KEY),
        ]);
        setToken(null);
        setRole(null);
      },
    }),
    [token, role, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>.");
  return ctx;
}
