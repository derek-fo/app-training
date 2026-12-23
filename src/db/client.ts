import * as SQLite from 'expo-sqlite';
import { migrateDatabaseIfNeeded } from '@/db/migrations';

const DATABASE_NAME = 'treino.db';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await db.execAsync('PRAGMA journal_mode = WAL;');
      await db.execAsync('PRAGMA foreign_keys = ON;');
      await migrateDatabaseIfNeeded(db);
      return db;
    })().catch((err) => {
      dbPromise = null;
      throw err;
    });
  }

  return dbPromise;
}

export async function initializeDatabase(): Promise<void> {
  await getDatabase();
}
