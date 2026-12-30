import { getDatabase } from '@/db/client';
import type { WeeklyGoalRecord } from '@/db/types';
import { createId, getLocalWeekStart, nowUtcIso } from '@/db/utils';

interface WeeklyGoalRow {
  id: string;
  target_days: number;
  effective_week_start: string;
  created_at: string;
}

function mapGoal(row: WeeklyGoalRow): WeeklyGoalRecord {
  return {
    id: row.id,
    targetDays: row.target_days,
    effectiveWeekStart: row.effective_week_start,
    createdAt: row.created_at,
  };
}

export const weeklyGoalRepository = {
  async setGoalForWeek(
    targetDays: number,
    weekStart: string = getLocalWeekStart(),
  ): Promise<WeeklyGoalRecord> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<WeeklyGoalRow>(
      `SELECT id, target_days, effective_week_start, created_at
       FROM weekly_goals WHERE effective_week_start = ?;`,
      [weekStart],
    );

    if (existing) {
      await db.runAsync(
        `UPDATE weekly_goals SET target_days = ? WHERE id = ?;`,
        [targetDays, existing.id],
      );
      return { ...mapGoal(existing), targetDays };
    }

    const record: WeeklyGoalRecord = {
      id: createId(),
      targetDays,
      effectiveWeekStart: weekStart,
      createdAt: nowUtcIso(),
    };

    await db.runAsync(
      `INSERT INTO weekly_goals (id, target_days, effective_week_start, created_at)
       VALUES (?, ?, ?, ?);`,
      [record.id, record.targetDays, record.effectiveWeekStart, record.createdAt],
    );

    return record;
  },

  async getGoalEffectiveForWeek(
    weekStart: string = getLocalWeekStart(),
  ): Promise<WeeklyGoalRecord | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<WeeklyGoalRow>(
      `SELECT id, target_days, effective_week_start, created_at
       FROM weekly_goals
       WHERE effective_week_start <= ?
       ORDER BY effective_week_start DESC
       LIMIT 1;`,
      [weekStart],
    );
    return row ? mapGoal(row) : null;
  },

  async listHistory(): Promise<WeeklyGoalRecord[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<WeeklyGoalRow>(
      `SELECT id, target_days, effective_week_start, created_at
       FROM weekly_goals
       ORDER BY effective_week_start DESC;`,
    );
    return rows.map(mapGoal);
  },
};
