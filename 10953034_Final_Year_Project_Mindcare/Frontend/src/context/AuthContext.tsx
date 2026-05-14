"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { authApi, tokenStorage, userApi, type TokenResponse, type UserProfile } from "@/lib/api";

export type AuthUser = UserProfile; 

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

function LoadingScreen() {
  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center gap-6 z-[999]"
      style={{ background: "linear-gradient(135deg,#E1F5FE 0%,#F3E5F5 100%)" }}
    >
      {/* Pulsing logo blob */}
      <div
        className="w-20 h-20 rounded-[28px] bg-[#111111] flex items-center justify-center shadow-2xl animate-pulse"
      >
        <div className="w-8 h-8 rounded-full bg-white" />
      </div>

      {/* Spinning pastel ring */}
      <div className="relative w-12 h-12">
        <svg className="w-12 h-12 animate-spin" viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="20" fill="none" stroke="#E0E0E0" strokeWidth="4" />
          <circle
            cx="24" cy="24" r="20" fill="none"
            stroke="#CE93D8" strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="90 126"
          />
        </svg>
      </div>

      <p className="text-sm font-extrabold text-gray-400 uppercase tracking-widest">
        Loading your space…
      </p>
    </div>
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = tokenStorage.get();

    if (!token) {
      setIsLoading(false);
      return;
    }

    userApi.getProfile()
      .then((profile) => {
        setUser(profile);
      })
      .catch(() => {
        tokenStorage.clear();
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const applyTokenResponse = useCallback((resp: TokenResponse) => {
    tokenStorage.set(resp.access_token);
    return userApi.getProfile().then(setUser);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const resp = await authApi.login({ email, password });
      await applyTokenResponse(resp);
    },
    [applyTokenResponse],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const resp = await authApi.register({ name, email, password });
      await applyTokenResponse(resp);
    },
    [applyTokenResponse],
  );

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      register,
      logout,
    }),
    [user, isLoading, login, register, logout],
  );

  if (isLoading) return <LoadingScreen />;

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>.");
  return ctx;
}
