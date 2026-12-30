import { userRepository } from '@/db/repositories';
import type { UserRecord } from '@/db/types';
import { generateSalt, hashPassword, verifyPassword } from '@/features/auth/password';
import { sessionStorage } from '@/features/auth/sessionStorage';
import { isValidEmail, MIN_PASSWORD_LENGTH, normalizeEmail } from '@/features/auth/validation';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

function toAuthUser(record: UserRecord): AuthUser {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
  };
}

export const authService = {
  async restoreState(): Promise<{
    user: AuthUser | null;
    hasAccount: boolean;
    accountEmail: string | null;
  }> {
    const current = await userRepository.getCurrent();
    if (!current) {
      await sessionStorage.clear();
      return { user: null, hasAccount: false, accountEmail: null };
    }

    const storedUserId = await sessionStorage.getUserId();
    if (!storedUserId) {
      return { user: null, hasAccount: true, accountEmail: current.email };
    }

    const record =
      current.id === storedUserId
        ? current
        : await userRepository.getById(storedUserId);
    if (!record) {
      await sessionStorage.clear();
      return { user: null, hasAccount: true, accountEmail: current.email };
    }

    return {
      user: toAuthUser(record),
      hasAccount: true,
      accountEmail: record.email,
    };
  },

  async register(input: {
    name: string;
    email: string;
    password: string;
  }): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
    const alreadyExists = await userRepository.hasAnyUser();
    if (alreadyExists) {
      return {
        ok: false,
        error: 'Já existe uma conta cadastrada neste aparelho.',
      };
    }

    const cleanName = input.name.trim();
    const cleanEmail = normalizeEmail(input.email);

    if (!cleanName) {
      return { ok: false, error: 'Informe seu nome.' };
    }
    if (!isValidEmail(cleanEmail)) {
      return { ok: false, error: 'Informe um e-mail válido.' };
    }
    if (input.password.length < MIN_PASSWORD_LENGTH) {
      return {
        ok: false,
        error: `A senha deve ter no mínimo ${MIN_PASSWORD_LENGTH} caracteres.`,
      };
    }

    const salt = await generateSalt();
    const passwordHash = await hashPassword(input.password, salt);
    const created = await userRepository.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      passwordSalt: salt,
    });

    await sessionStorage.saveUserId(created.id);
    return { ok: true, user: toAuthUser(created) };
  },

  async login(input: {
    email: string;
    password: string;
  }): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
    const GENERIC_ERROR = 'E-mail ou senha incorretos';
    const cleanEmail = normalizeEmail(input.email);

    if (!cleanEmail || !input.password) {
      return { ok: false, error: GENERIC_ERROR };
    }

    const record = await userRepository.findByEmail(cleanEmail);
    if (!record) {
      return { ok: false, error: GENERIC_ERROR };
    }

    const valid = await verifyPassword(
      input.password,
      record.passwordSalt,
      record.passwordHash,
    );

    if (!valid) {
      return { ok: false, error: GENERIC_ERROR };
    }

    await sessionStorage.saveUserId(record.id);
    return { ok: true, user: toAuthUser(record) };
  },

  async resetPassword(input: {
    newPassword: string;
  }): Promise<{ ok: true } | { ok: false; error: string }> {
    if (input.newPassword.length < MIN_PASSWORD_LENGTH) {
      return {
        ok: false,
        error: `A nova senha deve ter no mínimo ${MIN_PASSWORD_LENGTH} caracteres.`,
      };
    }

    const record = await userRepository.getCurrent();
    if (!record) {
      return { ok: false, error: 'Nenhuma conta cadastrada neste aparelho.' };
    }

    const salt = await generateSalt();
    const passwordHash = await hashPassword(input.newPassword, salt);
    await userRepository.updatePassword({
      id: record.id,
      passwordHash,
      passwordSalt: salt,
    });

    return { ok: true };
  },

  async logout(): Promise<void> {
    await sessionStorage.clear();
  },
};
