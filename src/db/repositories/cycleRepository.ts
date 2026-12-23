import { getDatabase } from '@/db/client';
import type { CycleEntryRecord, CycleStatus } from '@/db/types';
import { createId, nowUtcIso } from '@/db/utils';

interface CycleEntryRow {
  id: string;
  cycle_number: number;
  routine_id: string;
  status: CycleStatus;
  updated_at: string;
}

function mapCycleEntry(row: CycleEntryRow): CycleEntryRecord {
  return {
    id: row.id,
    cycleNumber: row.cycle_number,
    routineId: row.routine_id,
    status: row.status,
    updatedAt: row.updated_at,
  };
}

export const cycleRepository = {
  async listCurrentCycle(): Promise<CycleEntryRecord[]> {
    const db = await getDatabase();
    const maxRow = await db.getFirstAsync<{ max_cycle: number | null }>(
      `SELECT MAX(cycle_number) AS max_cycle FROM cycle_entries;`,
    );
    const cycleNumber = maxRow?.max_cycle ?? 1;

    const rows = await db.getAllAsync<CycleEntryRow>(
      `SELECT * FROM cycle_entries WHERE cycle_number = ? ORDER BY updated_at ASC;`,
      [cycleNumber],
    );
    return rows.map(mapCycleEntry);
  },

  async setStatus(input: {
    cycleNumber: number;
    routineId: string;
    status: CycleStatus;
  }): Promise<CycleEntryRecord> {
    const db = await getDatabase();
    const now = nowUtcIso();
    const existing = await db.getFirstAsync<CycleEntryRow>(
      `SELECT * FROM cycle_entries WHERE cycle_number = ? AND routine_id = ?;`,
      [input.cycleNumber, input.routineId],
    );

    if (existing) {
      await db.runAsync(
        `UPDATE cycle_entries SET status = ?, updated_at = ? WHERE id = ?;`,
        [input.status, now, existing.id],
      );
      return { ...mapCycleEntry(existing), status: input.status, updatedAt: now };
    }

    const record: CycleEntryRecord = {
      id: createId(),
      cycleNumber: input.cycleNumber,
      routineId: input.routineId,
      status: input.status,
      updatedAt: now,
    };

    await db.runAsync(
      `INSERT INTO cycle_entries (id, cycle_number, routine_id, status, updated_at)
       VALUES (?, ?, ?, ?, ?);`,
      [record.id, record.cycleNumber, record.routineId, record.status, record.updatedAt],
    );

    return record;
  },
};
