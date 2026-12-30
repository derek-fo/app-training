import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AppState } from 'react-native';
import { initializeDatabase } from '@/db/client';
import { authService, type AuthUser } from '@/features/auth/authService';
import {
  startExerciseImageSync,
  stopExerciseImageSync,
} from '@/features/exercises/imageCache';

interface SessionContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  hasAccount: boolean;
  accountEmail: string | null;
  isHydrating: boolean;
  initError: string | null;
  login: (input: {
    email: string;
    password: string;
  }) => Promise<{ ok: true } | { ok: false; error: string }>;
  register: (input: {
    name: string;
    email: string;
    password: string;
  }) => Promise<{ ok: true } | { ok: false; error: string }>;
  resetPassword: (input: {
    newPassword: string;
  }) => Promise<{ ok: true } | { ok: false; error: string }>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [hasAccount, setHasAccount] = useState(false);
  const [accountEmail, setAccountEmail] = useState<string | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        await initializeDatabase();
        const restored = await authService.restoreState();
        if (!active) return;
        setUser(restored.user);
        setHasAccount(restored.hasAccount);
        setAccountEmail(restored.accountEmail);
      } catch (error: unknown) {
        if (!active) return;
        setInitError(
          error instanceof Error
            ? error.message
            : 'Erro ao inicializar o banco de dados local.',
        );
      } finally {
        if (active) setIsHydrating(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user === null) {
      stopExerciseImageSync();
      return;
    }

    startExerciseImageSync({ resetBackoff: true });

    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        startExerciseImageSync({ resetBackoff: true });
      }
    });

    return () => {
      sub.remove();
    };
  }, [user]);

  const login = useCallback(
    async (input: { email: string; password: string }) => {
      const result = await authService.login(input);
      if (!result.ok) return result;
      setUser(result.user);
      setHasAccount(true);
      setAccountEmail(result.user.email);
      return { ok: true as const };
    },
    [],
  );

  const register = useCallback(
    async (input: { name: string; email: string; password: string }) => {
      const result = await authService.register(input);
      if (!result.ok) return result;
      setUser(result.user);
      setHasAccount(true);
      setAccountEmail(result.user.email);
      return { ok: true as const };
    },
    [],
  );

  const resetPassword = useCallback(async (input: { newPassword: string }) => {
    return authService.resetPassword(input);
  }, []);

  const signOut = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      hasAccount,
      accountEmail,
      isHydrating,
      initError,
      login,
      register,
      resetPassword,
      signOut,
    }),
    [
      user,
      hasAccount,
      accountEmail,
      isHydrating,
      initError,
      login,
      register,
      resetPassword,
      signOut,
    ],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error('useSession deve ser usado dentro de SessionProvider');
  }
  return ctx;
}
