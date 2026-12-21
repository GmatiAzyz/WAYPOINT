"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { AxiosError } from "axios";

import { getMe, logout, refreshSession, type AuthUser } from "@/services/auth";

type AuthContextType = {
  user: AuthUser | null;
  isLoading: boolean;
  setAuthenticatedUser: (user: AuthUser) => void;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const currentUser = await getMe();
    setUser(currentUser);
  }, []);

  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      try {
        let currentUser: AuthUser;

        try {
          currentUser = await getMe();
        } catch (error) {
          const status = (error as AxiosError).response?.status;

          if (status !== 401) throw error;

          await refreshSession();
          currentUser = await getMe();
        }

        if (active) setUser(currentUser);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    initializeAuth();

    return () => {
      active = false;
    };
  }, []);

  const setAuthenticatedUser = (authenticatedUser: AuthUser) => {
    setUser(authenticatedUser);
  };

  const signOut = async () => {
    try {
      await logout();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        setAuthenticatedUser,
        signOut,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
