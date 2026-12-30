import { getDatabase } from '@/db/client';
import {
  getEditWorkoutDraftKey,
  NEW_WORKOUT_DRAFT_KEY,
} from '@/db/repositories/routineDraftRepository';
import type {
  ArmSubgroup,
  ExerciseRecord,
  ExerciseType,
  MuscleGroup,
  RoutineExerciseRecord,
  RoutineRecord,
  RoutineSetRecord,
  SetKind,
} from '@/db/types';
import { createId, normalizeSearchText, nowUtcIso } from '@/db/utils';
import type {
  RoutineDetail,
  RoutineExerciseDetail,
  RoutineSummary,
  SaveRoutineInput,
} from '@/features/workouts/types';
import {
  countNameChars,
  WORKOUT_LIMITS,
} from '@/features/workouts/validation';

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

interface RoutineExerciseJoinedRow extends RoutineExerciseRow {
  ex_name: string;
  ex_muscle_group: MuscleGroup;
  ex_muscle_subgroup: ArmSubgroup | null;
  ex_exercise_type: ExerciseType;
  ex_equipment: string;
  ex_weight_per_dumbbell: number;
  ex_image_uri: string | null;
  ex_image_end_uri: string | null;
  ex_is_custom: number;
  ex_archived: number;
  ex_created_at: string;
  ex_updated_at: string;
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

function mapJoinedExercise(row: RoutineExerciseJoinedRow): ExerciseRecord {
  return {
    id: row.exercise_id,
    name: row.ex_name,
    muscleGroup: row.ex_muscle_group,
    muscleSubgroup: row.ex_muscle_subgroup,
    exerciseType: row.ex_exercise_type,
    equipment: row.ex_equipment,
    weightPerDumbbell: row.ex_weight_per_dumbbell === 1,
    imageUri: row.ex_image_uri,
    imageEndUri: row.ex_image_end_uri ?? null,
    isCustom: row.ex_is_custom === 1,
    archived: row.ex_archived === 1,
    createdAt: row.ex_created_at,
    updatedAt: row.ex_updated_at,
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

function assertValidSaveInput(input: SaveRoutineInput): void {
  const nameLen = countNameChars(input.name);
  if (nameLen < WORKOUT_LIMITS.MIN_NAME_LENGTH) {
    throw new Error('Informe o nome do treino.');
  }
  if (nameLen > WORKOUT_LIMITS.MAX_NAME_LENGTH) {
    throw new Error(
      `O nome do treino deve ter no máximo ${WORKOUT_LIMITS.MAX_NAME_LENGTH} caracteres.`,
    );
  }
  if (input.exercises.length === 0) {
    throw new Error('Adicione pelo menos 1 exercício ao treino.');
  }
  for (const ex of input.exercises) {
    if (
      !Number.isSafeInteger(ex.restSeconds) ||
      ex.restSeconds < WORKOUT_LIMITS.MIN_REST_SECONDS ||
      ex.restSeconds > WORKOUT_LIMITS.MAX_REST_SECONDS
    ) {
      throw new Error('Tempo de descanso fora do limite permitido (0 a 3600 s).');
    }
    const workingCount = ex.sets.filter((s) => s.setKind === 'working').length;
    if (workingCount === 0) {
      throw new Error('Cada exercício precisa de pelo menos 1 série válida.');
    }
    for (const s of ex.sets) {
      if (
        s.weightKg !== null &&
        (!Number.isFinite(s.weightKg) ||
          s.weightKg < 0 ||
          s.weightKg > WORKOUT_LIMITS.MAX_WEIGHT_KG)
      ) {
        throw new Error('Peso fora do limite permitido (0 a 999,99 kg).');
      }
      if (
        s.reps !== null &&
        (!Number.isSafeInteger(s.reps) ||
          s.reps < WORKOUT_LIMITS.MIN_REPS ||
          s.reps > WORKOUT_LIMITS.MAX_REPS)
      ) {
        throw new Error('Repetições fora do limite permitido (1 a 999).');
      }
      if (
        s.durationSeconds !== null &&
        (!Number.isSafeInteger(s.durationSeconds) ||
          s.durationSeconds < WORKOUT_LIMITS.MIN_DURATION_SECONDS)
      ) {
        throw new Error('Tempo da série inválido.');
      }
    }
  }
}

export const routineRepository = {
  async list(options?: {
    includeArchived?: boolean;
    onlyArchived?: boolean;
  }): Promise<RoutineRecord[]> {
    const db = await getDatabase();
    const where = options?.onlyArchived
      ? 'WHERE archived = 1'
      : options?.includeArchived
        ? ''
        : 'WHERE archived = 0';
    const orderBy = options?.onlyArchived
      ? 'ORDER BY updated_at DESC, created_at DESC'
      : 'ORDER BY sequence_order ASC, created_at ASC';
    const rows = await db.getAllAsync<RoutineRow>(
      `SELECT * FROM routines ${where} ${orderBy};`,
    );
    return rows.map(mapRoutine);
  },

  async getById(id: string): Promise<RoutineRecord | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<RoutineRow>(
      `SELECT * FROM routines WHERE id = ? LIMIT 1;`,
      [id],
    );
    return row ? mapRoutine(row) : null;
  },

  async hasCompletedSession(id: string): Promise<boolean> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt FROM workout_sessions WHERE routine_id = ? AND status = 'completed';`,
      [id],
    );
    return (row?.cnt ?? 0) > 0;
  },

  async findByNormalizedName(
    name: string,
    excludeId?: string,
  ): Promise<RoutineRecord | null> {
    const normalizedTarget = normalizeSearchText(name);
    if (!normalizedTarget) return null;

    const all = await this.list({ includeArchived: true });
    return (
      all.find(
        (r) =>
          r.id !== excludeId && normalizeSearchText(r.name) === normalizedTarget,
      ) ?? null
    );
  },

  async listSummaries(options?: {
    onlyArchived?: boolean;
  }): Promise<RoutineSummary[]> {
    const db = await getDatabase();
    const routines = await this.list({ onlyArchived: options?.onlyArchived });
    if (routines.length === 0) {
      return [];
    }

    const routineIds = routines.map((r) => r.id);
    const placeholders = routineIds.map(() => '?').join(', ');

    const [exerciseRows, setRows, completedRows] = await Promise.all([
      db.getAllAsync<{
        routine_id: string;
        muscle_group: MuscleGroup;
        sort_order: number;
      }>(
        `SELECT re.routine_id, e.muscle_group, re.sort_order
         FROM routine_exercises re
         INNER JOIN exercises e ON e.id = re.exercise_id
         WHERE re.routine_id IN (${placeholders})
         ORDER BY re.sort_order ASC;`,
        routineIds,
      ),
      db.getAllAsync<{
        routine_id: string;
        set_kind: SetKind;
      }>(
        `SELECT re.routine_id, rs.set_kind
         FROM routine_sets rs
         INNER JOIN routine_exercises re ON re.id = rs.routine_exercise_id
         WHERE re.routine_id IN (${placeholders});`,
        routineIds,
      ),
      db.getAllAsync<{ routine_id: string }>(
        `SELECT DISTINCT routine_id
         FROM workout_sessions
         WHERE routine_id IN (${placeholders}) AND status = 'completed';`,
        routineIds,
      ),
    ]);

    const completedSet = new Set(completedRows.map((r) => r.routine_id));
    const exerciseCounts = new Map<string, number>();
    const groupMaps = new Map<string, MuscleGroup[]>();

    for (const row of exerciseRows) {
      exerciseCounts.set(
        row.routine_id,
        (exerciseCounts.get(row.routine_id) ?? 0) + 1,
      );
      const list = groupMaps.get(row.routine_id) ?? [];
      if (!list.includes(row.muscle_group)) {
        list.push(row.muscle_group);
        groupMaps.set(row.routine_id, list);
      }
    }

    const workingCounts = new Map<string, number>();
    const warmupCounts = new Map<string, number>();
    for (const row of setRows) {
      if (row.set_kind === 'working') {
        workingCounts.set(
          row.routine_id,
          (workingCounts.get(row.routine_id) ?? 0) + 1,
        );
      } else {
        warmupCounts.set(
          row.routine_id,
          (warmupCounts.get(row.routine_id) ?? 0) + 1,
        );
      }
    }

    return routines.map((routine) => ({
      routine,
      exerciseCount: exerciseCounts.get(routine.id) ?? 0,
      workingSetsCount: workingCounts.get(routine.id) ?? 0,
      warmupSetsCount: warmupCounts.get(routine.id) ?? 0,
      muscleGroups: groupMaps.get(routine.id) ?? [],
      hasCompletedSession: completedSet.has(routine.id),
    }));
  },

  async getDetail(id: string): Promise<RoutineDetail | null> {
    const db = await getDatabase();
    const routine = await this.getById(id);
    if (!routine) return null;

    const [joinedExercises, setRows, hasCompletedSession] = await Promise.all([
      db.getAllAsync<RoutineExerciseJoinedRow>(
        `SELECT
           re.id,
           re.routine_id,
           re.exercise_id,
           re.sort_order,
           re.rest_seconds,
           e.name AS ex_name,
           e.muscle_group AS ex_muscle_group,
           e.muscle_subgroup AS ex_muscle_subgroup,
           e.exercise_type AS ex_exercise_type,
           e.equipment AS ex_equipment,
           e.weight_per_dumbbell AS ex_weight_per_dumbbell,
           e.image_uri AS ex_image_uri,
           e.image_end_uri AS ex_image_end_uri,
           e.is_custom AS ex_is_custom,
           e.archived AS ex_archived,
           e.created_at AS ex_created_at,
           e.updated_at AS ex_updated_at
         FROM routine_exercises re
         INNER JOIN exercises e ON e.id = re.exercise_id
         WHERE re.routine_id = ?
         ORDER BY re.sort_order ASC;`,
        [id],
      ),
      db.getAllAsync<RoutineSetRow>(
        `SELECT rs.*
         FROM routine_sets rs
         INNER JOIN routine_exercises re ON re.id = rs.routine_exercise_id
         WHERE re.routine_id = ?
         ORDER BY re.sort_order ASC, rs.sort_order ASC;`,
        [id],
      ),
      this.hasCompletedSession(id),
    ]);

    const setsByExercise = new Map<string, RoutineSetRecord[]>();
    for (const row of setRows) {
      const list = setsByExercise.get(row.routine_exercise_id) ?? [];
      list.push(mapRoutineSet(row));
      setsByExercise.set(row.routine_exercise_id, list);
    }

    const exercises: RoutineExerciseDetail[] = joinedExercises.map((row) => ({
      id: row.id,
      routineId: row.routine_id,
      exerciseId: row.exercise_id,
      sortOrder: row.sort_order,
      restSeconds: row.rest_seconds,
      exercise: mapJoinedExercise(row),
      sets: setsByExercise.get(row.id) ?? [],
    }));

    return {
      routine,
      exercises,
      hasCompletedSession,
    };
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

  /**
   * Salva nova rotina com todos os exercícios e séries em uma única transação (tudo ou nada).
   * RN-24: entra no fim da sequência.
   * RN-76: se já existir ciclo ativo, entra nele como pendente.
   * RN-69: limpa o rascunho de treino novo na mesma transação.
   */
  async saveNew(input: SaveRoutineInput): Promise<RoutineRecord> {
    assertValidSaveInput(input);
    const db = await getDatabase();
    const now = nowUtcIso();
    const routineId = createId();
    let createdRecord: RoutineRecord | null = null;

    await db.withTransactionAsync(async () => {
      const maxRow = await db.getFirstAsync<{ max_order: number | null }>(
        `SELECT MAX(sequence_order) AS max_order FROM routines WHERE archived = 0;`,
      );
      const nextOrder = (maxRow?.max_order ?? -1) + 1;
      const trimmedName = input.name.trim();

      await db.runAsync(
        `INSERT INTO routines (id, name, sequence_order, archived, created_at, updated_at)
         VALUES (?, ?, ?, 0, ?, ?);`,
        [routineId, trimmedName, nextOrder, now, now],
      );

      for (let exIdx = 0; exIdx < input.exercises.length; exIdx += 1) {
        const ex = input.exercises[exIdx];
        const routineExerciseId = createId();
        await db.runAsync(
          `INSERT INTO routine_exercises (id, routine_id, exercise_id, sort_order, rest_seconds)
           VALUES (?, ?, ?, ?, ?);`,
          [routineExerciseId, routineId, ex.exerciseId, exIdx, ex.restSeconds],
        );

        for (let setIdx = 0; setIdx < ex.sets.length; setIdx += 1) {
          const s = ex.sets[setIdx];
          await db.runAsync(
            `INSERT INTO routine_sets (
               id, routine_exercise_id, sort_order, set_kind, weight_kg, reps, duration_seconds
             ) VALUES (?, ?, ?, ?, ?, ?, ?);`,
            [
              createId(),
              routineExerciseId,
              setIdx,
              s.setKind,
              s.weightKg,
              s.reps,
              s.durationSeconds,
            ],
          );
        }
      }

      // RN-76: se já existir um ciclo em curso, a rotina nova entra nele como pendente
      const cycleRow = await db.getFirstAsync<{ max_cycle: number | null }>(
        `SELECT MAX(cycle_number) AS max_cycle FROM cycle_entries;`,
      );
      if (cycleRow?.max_cycle !== null && cycleRow?.max_cycle !== undefined) {
        await db.runAsync(
          `INSERT OR IGNORE INTO cycle_entries (id, cycle_number, routine_id, status, updated_at)
           VALUES (?, ?, ?, 'pending', ?);`,
          [createId(), cycleRow.max_cycle, routineId, now],
        );
      }

      await db.runAsync(`DELETE FROM routine_drafts WHERE draft_key = ?;`, [
        NEW_WORKOUT_DRAFT_KEY,
      ]);

      createdRecord = {
        id: routineId,
        name: trimmedName,
        sequenceOrder: nextOrder,
        archived: false,
        createdAt: now,
        updatedAt: now,
      };
    });

    if (!createdRecord) {
      throw new Error('Falha ao salvar rotina.');
    }

    return createdRecord;
  },

  /**
   * Atualiza rotina existente com exercícios e séries em uma única transação (tudo ou nada).
   * RN-21: nunca altera sessões passadas.
   * RN-78: mantém o mesmo ID e posição na sequência e remove o rascunho da edição.
   */
  async updateFull(
    routineId: string,
    input: SaveRoutineInput,
  ): Promise<RoutineRecord> {
    assertValidSaveInput(input);
    const db = await getDatabase();
    const now = nowUtcIso();
    let updatedRecord: RoutineRecord | null = null;

    await db.withTransactionAsync(async () => {
      const existing = await db.getFirstAsync<RoutineRow>(
        `SELECT * FROM routines WHERE id = ? LIMIT 1;`,
        [routineId],
      );
      if (!existing) {
        throw new Error('Treino não encontrado.');
      }

      const trimmedName = input.name.trim();
      await db.runAsync(
        `UPDATE routines SET name = ?, updated_at = ? WHERE id = ?;`,
        [trimmedName, now, routineId],
      );

      // Remove aparições antigas (cascateia para routine_sets) sem tocar em sessões passadas
      await db.runAsync(`DELETE FROM routine_exercises WHERE routine_id = ?;`, [
        routineId,
      ]);

      for (let exIdx = 0; exIdx < input.exercises.length; exIdx += 1) {
        const ex = input.exercises[exIdx];
        const routineExerciseId = createId();
        await db.runAsync(
          `INSERT INTO routine_exercises (id, routine_id, exercise_id, sort_order, rest_seconds)
           VALUES (?, ?, ?, ?, ?);`,
          [routineExerciseId, routineId, ex.exerciseId, exIdx, ex.restSeconds],
        );

        for (let setIdx = 0; setIdx < ex.sets.length; setIdx += 1) {
          const s = ex.sets[setIdx];
          await db.runAsync(
            `INSERT INTO routine_sets (
               id, routine_exercise_id, sort_order, set_kind, weight_kg, reps, duration_seconds
             ) VALUES (?, ?, ?, ?, ?, ?, ?);`,
            [
              createId(),
              routineExerciseId,
              setIdx,
              s.setKind,
              s.weightKg,
              s.reps,
              s.durationSeconds,
            ],
          );
        }
      }

      await db.runAsync(`DELETE FROM routine_drafts WHERE draft_key = ?;`, [
        getEditWorkoutDraftKey(routineId),
      ]);

      updatedRecord = {
        ...mapRoutine(existing),
        name: trimmedName,
        updatedAt: now,
      };
    });

    if (!updatedRecord) {
      throw new Error('Falha ao atualizar rotina.');
    }

    return updatedRecord;
  },

  async reorder(orderedRoutineIds: string[]): Promise<void> {
    if (orderedRoutineIds.length === 0) return;
    const db = await getDatabase();
    const now = nowUtcIso();

    await db.withTransactionAsync(async () => {
      for (let index = 0; index < orderedRoutineIds.length; index += 1) {
        await db.runAsync(
          `UPDATE routines
           SET sequence_order = ?, updated_at = ?
           WHERE id = ? AND archived = 0;`,
          [index, now, orderedRoutineIds[index]],
        );
      }
    });
  },

  async archive(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE routines SET archived = 1, updated_at = ? WHERE id = ?;`,
      [nowUtcIso(), id],
    );
  },

  /**
   * RN-68 / E4-26: Restaurar devolve o treino no FIM da sequência ativa.
   */
  async restore(id: string): Promise<void> {
    const db = await getDatabase();
    const now = nowUtcIso();

    await db.withTransactionAsync(async () => {
      const maxRow = await db.getFirstAsync<{ max_order: number | null }>(
        `SELECT MAX(sequence_order) AS max_order FROM routines WHERE archived = 0;`,
      );
      const nextOrder = (maxRow?.max_order ?? -1) + 1;

      await db.runAsync(
        `UPDATE routines
         SET archived = 0, sequence_order = ?, updated_at = ?
         WHERE id = ?;`,
        [nextOrder, now, id],
      );
    });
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

  /**
   * RN-27 / RN-66 / RN-67:
   * Treino feito = tem pelo menos uma sessão finalizada (status = 'completed') -> arquiva.
   * Todo o resto (sem sessão, no ciclo, pulado, ou só com sessões descartadas) -> apaga de vez.
   */
  async archiveOrDelete(id: string): Promise<'archived' | 'deleted'> {
    const db = await getDatabase();
    const hasCompleted = await this.hasCompletedSession(id);

    if (hasCompleted) {
      await this.archive(id);
      return 'archived';
    }

    await db.withTransactionAsync(async () => {
      await db.runAsync(`DELETE FROM cycle_entries WHERE routine_id = ?;`, [id]);
      await db.runAsync(
        `UPDATE workout_sessions
         SET routine_id = NULL
         WHERE routine_id = ? AND status = 'discarded';`,
        [id],
      );
      await db.runAsync(`DELETE FROM routines WHERE id = ?;`, [id]);
    });

    return 'deleted';
  },
};
