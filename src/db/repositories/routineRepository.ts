import { getDatabase } from '@/db/client';
import type {
  RoutineExerciseRecord,
  RoutineRecord,
  RoutineSetRecord,
  SetKind,
} from '@/db/types';
import { createId, nowUtcIso } from '@/db/utils';

interface RoutineRow {
  id: string;
  name: string;
  sequence_order: number;
  archived: number;
  created_at: string;
  updated_at: string;
}

interface RoutineExerciseRow {
  id: string;
  routine_id: string;
  exercise_id: string;
  sort_order: number;
  rest_seconds: number;
}

interface RoutineSetRow {
  id: string;
  routine_exercise_id: string;
  sort_order: number;
  set_kind: SetKind;
  weight_kg: number | null;
  reps: number | null;
  duration_seconds: number | null;
}

function mapRoutine(row: RoutineRow): RoutineRecord {
  return {
    id: row.id,
    name: row.name,
    sequenceOrder: row.sequence_order,
    archived: row.archived === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapRoutineExercise(row: RoutineExerciseRow): RoutineExerciseRecord {
  return {
    id: row.id,
    routineId: row.routine_id,
    exerciseId: row.exercise_id,
    sortOrder: row.sort_order,
    restSeconds: row.rest_seconds,
  };
}

function mapRoutineSet(row: RoutineSetRow): RoutineSetRecord {
  return {
    id: row.id,
    routineExerciseId: row.routine_exercise_id,
    sortOrder: row.sort_order,
    setKind: row.set_kind,
    weightKg: row.weight_kg,
    reps: row.reps,
    durationSeconds: row.duration_seconds,
  };
}

export const routineRepository = {
  async list(options?: { includeArchived?: boolean }): Promise<RoutineRecord[]> {
    const db = await getDatabase();
    const where = options?.includeArchived ? '' : 'WHERE archived = 0';
    const rows = await db.getAllAsync<RoutineRow>(
      `SELECT * FROM routines ${where} ORDER BY sequence_order ASC, created_at ASC;`,
    );
    return rows.map(mapRoutine);
  },

  async create(input: { name: string; sequenceOrder?: number }): Promise<RoutineRecord> {
    const db = await getDatabase();
    const now = nowUtcIso();
    let order = input.sequenceOrder;

    if (order === undefined) {
      const maxRow = await db.getFirstAsync<{ max_order: number | null }>(
        `SELECT MAX(sequence_order) AS max_order FROM routines WHERE archived = 0;`,
      );
      order = (maxRow?.max_order ?? -1) + 1;
    }

    const record: RoutineRecord = {
      id: createId(),
      name: input.name.trim(),
      sequenceOrder: order,
      archived: false,
      createdAt: now,
      updatedAt: now,
    };

    await db.runAsync(
      `INSERT INTO routines (id, name, sequence_order, archived, created_at, updated_at)
       VALUES (?, ?, ?, 0, ?, ?);`,
      [record.id, record.name, record.sequenceOrder, record.createdAt, record.updatedAt],
    );

    return record;
  },

  async listExercises(routineId: string): Promise<RoutineExerciseRecord[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<RoutineExerciseRow>(
      `SELECT * FROM routine_exercises WHERE routine_id = ? ORDER BY sort_order ASC;`,
      [routineId],
    );
    return rows.map(mapRoutineExercise);
  },

  async listSets(routineExerciseId: string): Promise<RoutineSetRecord[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<RoutineSetRow>(
      `SELECT * FROM routine_sets WHERE routine_exercise_id = ? ORDER BY sort_order ASC;`,
      [routineExerciseId],
    );
    return rows.map(mapRoutineSet);
  },

  async archiveOrDelete(id: string): Promise<'archived' | 'deleted'> {
    const db = await getDatabase();
    const used = await db.getFirstAsync<{ cnt: number }>(
      `SELECT (
        (SELECT COUNT(*) FROM workout_sessions WHERE routine_id = ?) +
        (SELECT COUNT(*) FROM cycle_entries WHERE routine_id = ?)
      ) AS cnt;`,
      [id, id],
    );

    if ((used?.cnt ?? 0) > 0) {
      await db.runAsync(
        `UPDATE routines SET archived = 1, updated_at = ? WHERE id = ?;`,
        [nowUtcIso(), id],
      );
      return 'archived';
    }

    await db.runAsync(`DELETE FROM routines WHERE id = ?;`, [id]);
    return 'deleted';
  },
};
