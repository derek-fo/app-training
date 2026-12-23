import { getDatabase } from '@/db/client';
import type {
  ArmSubgroup,
  ExerciseRecord,
  ExerciseType,
  MuscleGroup,
} from '@/db/types';
import { createId, nowUtcIso } from '@/db/utils';

interface ExerciseRow {
  id: string;
  name: string;
  muscle_group: MuscleGroup;
  muscle_subgroup: ArmSubgroup | null;
  exercise_type: ExerciseType;
  equipment: string;
  weight_per_dumbbell: number;
  image_uri: string | null;
  is_custom: number;
  archived: number;
  created_at: string;
  updated_at: string;
}

function mapExercise(row: ExerciseRow): ExerciseRecord {
  return {
    id: row.id,
    name: row.name,
    muscleGroup: row.muscle_group,
    muscleSubgroup: row.muscle_subgroup,
    exerciseType: row.exercise_type,
    equipment: row.equipment,
    weightPerDumbbell: row.weight_per_dumbbell === 1,
    imageUri: row.image_uri,
    isCustom: row.is_custom === 1,
    archived: row.archived === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const exerciseRepository = {
  async list(options?: { includeArchived?: boolean }): Promise<ExerciseRecord[]> {
    const db = await getDatabase();
    const where = options?.includeArchived ? '' : 'WHERE archived = 0';
    const rows = await db.getAllAsync<ExerciseRow>(
      `SELECT * FROM exercises ${where} ORDER BY name ASC;`,
    );
    return rows.map(mapExercise);
  },

  async create(input: {
    name: string;
    muscleGroup: MuscleGroup;
    muscleSubgroup?: ArmSubgroup | null;
    exerciseType: ExerciseType;
    equipment?: string;
    weightPerDumbbell?: boolean;
    imageUri?: string | null;
    isCustom?: boolean;
  }): Promise<ExerciseRecord> {
    const db = await getDatabase();
    const now = nowUtcIso();
    const subgroup = input.muscleGroup === 'braco' ? (input.muscleSubgroup ?? 'biceps') : null;
    const record: ExerciseRecord = {
      id: createId(),
      name: input.name.trim(),
      muscleGroup: input.muscleGroup,
      muscleSubgroup: subgroup,
      exerciseType: input.exerciseType,
      equipment: input.equipment?.trim() ?? '',
      weightPerDumbbell: Boolean(input.weightPerDumbbell),
      imageUri: input.imageUri ?? null,
      isCustom: Boolean(input.isCustom),
      archived: false,
      createdAt: now,
      updatedAt: now,
    };

    await db.runAsync(
      `INSERT INTO exercises (
        id, name, muscle_group, muscle_subgroup, exercise_type,
        equipment, weight_per_dumbbell, image_uri, is_custom, archived,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?);`,
      [
        record.id,
        record.name,
        record.muscleGroup,
        record.muscleSubgroup,
        record.exerciseType,
        record.equipment,
        record.weightPerDumbbell ? 1 : 0,
        record.imageUri,
        record.isCustom ? 1 : 0,
        record.createdAt,
        record.updatedAt,
      ],
    );

    return record;
  },

  async archiveOrDelete(id: string): Promise<'archived' | 'deleted'> {
    const db = await getDatabase();
    const used = await db.getFirstAsync<{ cnt: number }>(
      `SELECT (
        (SELECT COUNT(*) FROM routine_exercises WHERE exercise_id = ?) +
        (SELECT COUNT(*) FROM session_exercises WHERE exercise_id = ?)
      ) AS cnt;`,
      [id, id],
    );

    if ((used?.cnt ?? 0) > 0) {
      await db.runAsync(
        `UPDATE exercises SET archived = 1, updated_at = ? WHERE id = ?;`,
        [nowUtcIso(), id],
      );
      return 'archived';
    }

    await db.runAsync(`DELETE FROM exercises WHERE id = ?;`, [id]);
    return 'deleted';
  },
};
