import { getDatabase } from '@/db/client';
import type { SettingsRecord } from '@/db/types';
import { nowUtcIso } from '@/db/utils';

interface SettingsRow {
  id: string;
  default_rest_seconds: number;
  progression_reps_threshold: number;
  updated_at: string;
}

function mapSettings(row: SettingsRow): SettingsRecord {
  return {
    id: row.id,
    defaultRestSeconds: row.default_rest_seconds,
    progressionRepsThreshold: row.progression_reps_threshold,
    updatedAt: row.updated_at,
  };
}

export const settingsRepository = {
  async get(): Promise<SettingsRecord> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<SettingsRow>(
      `SELECT id, default_rest_seconds, progression_reps_threshold, updated_at
       FROM settings WHERE id = 'default';`,
    );

    if (!row) {
      const now = nowUtcIso();
      await db.runAsync(
        `INSERT INTO settings (id, default_rest_seconds, progression_reps_threshold, updated_at)
         VALUES ('default', 90, 12, ?);`,
        [now],
      );
      return {
        id: 'default',
        defaultRestSeconds: 90,
        progressionRepsThreshold: 12,
        updatedAt: now,
      };
    }

    return mapSettings(row);
  },

  async update(input: {
    defaultRestSeconds?: number;
    progressionRepsThreshold?: number;
  }): Promise<SettingsRecord> {
    const db = await getDatabase();
    const current = await this.get();
    const nextRest = input.defaultRestSeconds ?? current.defaultRestSeconds;
    const nextReps = input.progressionRepsThreshold ?? current.progressionRepsThreshold;
    const now = nowUtcIso();

    await db.runAsync(
      `UPDATE settings
       SET default_rest_seconds = ?, progression_reps_threshold = ?, updated_at = ?
       WHERE id = 'default';`,
      [nextRest, nextReps, now],
    );

    return {
      id: 'default',
      defaultRestSeconds: nextRest,
      progressionRepsThreshold: nextReps,
      updatedAt: now,
    };
  },
};
