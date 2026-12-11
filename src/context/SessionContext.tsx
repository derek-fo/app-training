import React, { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type UserRole = 'athlete' | 'trainer';
export type TrainerVerificationStatus = 'none' | 'pending' | 'approved' | 'rejected';

export interface SessionUser {
  name: string;
  email: string;
  role: UserRole;
  trainerStatus: TrainerVerificationStatus;
  crefNumber?: string;
  documentName?: string;
}

interface SessionContextValue {
  user: SessionUser;
  isAuthenticated: boolean;
  canAccessTrainerPanel: boolean;
  isTrainerPending: boolean;
  signIn: (nextUser?: Partial<SessionUser>) => void;
  signOut: () => void;
  setSessionUser: (next: SessionUser) => void;
  setDemoPreset: (preset: 'athlete' | 'trainer-pending' | 'trainer-approved') => void;
}

const DEFAULT_USER: SessionUser = {
  name: 'Lucas Andrade',
  email: 'lucas.atleta@orion.fit',
  role: 'athlete',
  trainerStatus: 'none',
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser>(DEFAULT_USER);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const signIn = (nextUser?: Partial<SessionUser>) => {
    if (nextUser) {
      setUser((prev) => ({ ...prev, ...nextUser }));
    }
    setIsAuthenticated(true);
  };

  const signOut = () => {
    setIsAuthenticated(false);
  };

  const setSessionUser = (next: SessionUser) => {
    setUser(next);
    setIsAuthenticated(true);
  };

  const setDemoPreset = (preset: 'athlete' | 'trainer-pending' | 'trainer-approved') => {
    if (preset === 'athlete') {
      setUser({
        name: 'Lucas Andrade',
        email: 'lucas.atleta@orion.fit',
        role: 'athlete',
        trainerStatus: 'none',
      });
      return;
    }

    if (preset === 'trainer-pending') {
      setUser({
        name: 'Coach Rafael',
        email: 'rafael.personal@orion.fit',
        role: 'trainer',
        trainerStatus: 'pending',
        crefNumber: '018492-G/RS',
        documentName: 'CREF_Rafael_2026.pdf',
      });
      return;
    }

    setUser({
      name: 'Coach Rafael',
      email: 'rafael.personal@orion.fit',
      role: 'trainer',
      trainerStatus: 'approved',
      crefNumber: '018492-G/RS',
      documentName: 'CREF_Rafael_2026.pdf',
    });
  };

  const value = useMemo<SessionContextValue>(
    () => ({
      user,
      isAuthenticated,
      canAccessTrainerPanel: user.role === 'trainer' && user.trainerStatus === 'approved',
      isTrainerPending: user.role === 'trainer' && user.trainerStatus === 'pending',
      signIn,
      signOut,
      setSessionUser,
      setDemoPreset,
    }),
    [user, isAuthenticated],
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
