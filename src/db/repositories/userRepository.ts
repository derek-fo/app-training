import { getDatabase } from '@/db/client';
import type { UserRecord } from '@/db/types';
import { createId, nowUtcIso } from '@/db/utils';

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  password_salt: string;
  created_at: string;
  updated_at: string;
}

function mapUser(row: UserRow): UserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    passwordSalt: row.password_salt,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const userRepository = {
  async hasAnyUser(): Promise<boolean> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ cnt: number }>('SELECT COUNT(*) AS cnt FROM users;');
    return (row?.cnt ?? 0) > 0;
  },

  async getCurrent(): Promise<UserRecord | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<UserRow>(
      `SELECT id, name, email, password_hash, password_salt, created_at, updated_at
       FROM users LIMIT 1;`,
    );
    return row ? mapUser(row) : null;
  },

  async getById(id: string): Promise<UserRecord | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<UserRow>(
      `SELECT id, name, email, password_hash, password_salt, created_at, updated_at
       FROM users WHERE id = ? LIMIT 1;`,
      [id],
    );
    return row ? mapUser(row) : null;
  },

  async findByEmail(email: string): Promise<UserRecord | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<UserRow>(
      `SELECT id, name, email, password_hash, password_salt, created_at, updated_at
       FROM users WHERE lower(email) = lower(?) LIMIT 1;`,
      [email.trim()],
    );
    return row ? mapUser(row) : null;
  },

  async create(input: {
    name: string;
    email: string;
    passwordHash: string;
    passwordSalt: string;
  }): Promise<UserRecord> {
    const db = await getDatabase();
    const now = nowUtcIso();
    const record: UserRecord = {
      id: createId(),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      passwordHash: input.passwordHash,
      passwordSalt: input.passwordSalt,
      createdAt: now,
      updatedAt: now,
    };

    await db.runAsync(
      `INSERT INTO users (id, name, email, password_hash, password_salt, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [
        record.id,
        record.name,
        record.email,
        record.passwordHash,
        record.passwordSalt,
        record.createdAt,
        record.updatedAt,
      ],
    );

    return record;
  },

  async updatePassword(input: {
    id: string;
    passwordHash: string;
    passwordSalt: string;
  }): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE users SET password_hash = ?, password_salt = ?, updated_at = ? WHERE id = ?;`,
      [input.passwordHash, input.passwordSalt, nowUtcIso(), input.id],
    );
  },
};
