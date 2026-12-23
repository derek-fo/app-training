import { getDatabase } from '@/db/client';
import type {
  SessionExerciseRecord,
  SessionSetRecord,
  SessionStatus,
  WorkoutSessionRecord,
} from '@/db/types';
import { createId, nowUtcIso } from '@/db/utils';

interface SessionRow {
  id: string;
  routine_id: string | null;
  name_snapshot: string;
  started_at: string;
  ended_at: string | null;
  status: SessionStatus;
}

interface SessionExerciseRow {
  id: string;
  session_id: string;
  exercise_id: string;
  exercise_name_snapshot: string;
  exercise_type_snapshot: SessionExerciseRecord['exerciseTypeSnapshot'];
  weight_per_dumbbell_snapshot: number;
  sort_order: number;
}

interface SessionSetRow {
  id: string;
  session_exercise_id: string;
  sort_order: number;
  set_kind: SessionSetRecord['setKind'];
  weight_kg: number | null;
  reps: number | null;
  duration_seconds: number | null;
  completed_at: string | null;
}

function mapSession(row: SessionRow): WorkoutSessionRecord {
  return {
    id: row.id,
    routineId: row.routine_id,
    nameSnapshot: row.name_snapshot,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    status: row.status,
  };
}

function mapSessionExercise(row: SessionExerciseRow): SessionExerciseRecord {
  return {
    id: row.id,
    sessionId: row.session_id,
    exerciseId: row.exercise_id,
    exerciseNameSnapshot: row.exercise_name_snapshot,
    exerciseTypeSnapshot: row.exercise_type_snapshot,
    weightPerDumbbellSnapshot: row.weight_per_dumbbell_snapshot === 1,
    sortOrder: row.sort_order,
  };
}

function mapSessionSet(row: SessionSetRow): SessionSetRecord {
  return {
    id: row.id,
    sessionExerciseId: row.session_exercise_id,
    sortOrder: row.sort_order,
    setKind: row.set_kind,
    weightKg: row.weight_kg,
    reps: row.reps,
    durationSeconds: row.duration_seconds,
    completedAt: row.completed_at,
  };
}

export const sessionRepository = {
  async getInProgress(): Promise<WorkoutSessionRecord | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<SessionRow>(
      `SELECT * FROM workout_sessions WHERE status = 'in_progress' LIMIT 1;`,
    );
    return row ? mapSession(row) : null;
  },

  async startSession(input: {
    routineId?: string | null;
    nameSnapshot: string;
  }): Promise<WorkoutSessionRecord> {
    const db = await getDatabase();
    const record: WorkoutSessionRecord = {
      id: createId(),
      routineId: input.routineId ?? null,
      nameSnapshot: input.nameSnapshot.trim(),
      startedAt: nowUtcIso(),
      endedAt: null,
      status: 'in_progress',
    };

    await db.runAsync(
      `INSERT INTO workout_sessions (id, routine_id, name_snapshot, started_at, ended_at, status)
       VALUES (?, ?, ?, ?, NULL, 'in_progress');`,
      [record.id, record.routineId, record.nameSnapshot, record.startedAt],
    );

    return record;
  },

  async finishSession(
    sessionId: string,
    finalStatus: 'completed' | 'discarded',
  ): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE workout_sessions SET status = ?, ended_at = ? WHERE id = ?;`,
      [finalStatus, nowUtcIso(), sessionId],
    );
  },

  async listCompleted(limit = 50): Promise<WorkoutSessionRecord[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<SessionRow>(
      `SELECT * FROM workout_sessions
       WHERE status = 'completed'
       ORDER BY started_at DESC
       LIMIT ?;`,
      [limit],
    );
    return rows.map(mapSession);
  },

  async listExercises(sessionId: string): Promise<SessionExerciseRecord[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<SessionExerciseRow>(
      `SELECT * FROM session_exercises WHERE session_id = ? ORDER BY sort_order ASC;`,
      [sessionId],
    );
    return rows.map(mapSessionExercise);
  },

  async listSets(sessionExerciseId: string): Promise<SessionSetRecord[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<SessionSetRow>(
      `SELECT * FROM session_sets WHERE session_exercise_id = ? ORDER BY sort_order ASC;`,
      [sessionExerciseId],
    );
    return rows.map(mapSessionSet);
  },
};
