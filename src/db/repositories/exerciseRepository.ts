import { getDatabase } from '@/db/client';
import type {
  ArmSubgroup,
  ExerciseRecord,
  ExerciseType,
  MuscleGroup,
} from '@/db/types';
import { createId, normalizeSearchText, nowUtcIso } from '@/db/utils';

interface ExerciseRow {
  id: string;
  name: string;
  muscle_group: MuscleGroup;
  muscle_subgroup: ArmSubgroup | null;
  exercise_type: ExerciseType;
  equipment: string;
  weight_per_dumbbell: number;
  image_uri: string | null;
  image_end_uri: string | null;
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
    imageEndUri: row.image_end_uri ?? null,
    isCustom: row.is_custom === 1,
    archived: row.archived === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const exerciseRepository = {
  async list(options?: {
    includeArchived?: boolean;
    onlyArchived?: boolean;
  }): Promise<ExerciseRecord[]> {
    const db = await getDatabase();
    const where = options?.onlyArchived
      ? 'WHERE archived = 1'
      : options?.includeArchived
        ? ''
        : 'WHERE archived = 0';
    const rows = await db.getAllAsync<ExerciseRow>(
      `SELECT * FROM exercises ${where} ORDER BY name COLLATE NOCASE ASC;`,
    );
    return rows.map(mapExercise);
  },

  async getById(id: string): Promise<ExerciseRecord | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<ExerciseRow>(
      `SELECT * FROM exercises WHERE id = ? LIMIT 1;`,
      [id],
    );
    return row ? mapExercise(row) : null;
  },

  async isUsed(id: string): Promise<boolean> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ cnt: number }>(
      `SELECT (
        (SELECT COUNT(*) FROM routine_exercises WHERE exercise_id = ?) +
        (SELECT COUNT(*) FROM session_exercises WHERE exercise_id = ?)
      ) AS cnt;`,
      [id, id],
    );
    return (row?.cnt ?? 0) > 0;
  },

  async findByNormalizedName(
    name: string,
    excludeId?: string,
  ): Promise<ExerciseRecord | null> {
    const normalizedTarget = normalizeSearchText(name);
    if (!normalizedTarget) return null;

    const all = await this.list({ includeArchived: true });
    return (
      all.find(
        (ex) =>
          ex.id !== excludeId &&
          normalizeSearchText(ex.name) === normalizedTarget,
      ) ?? null
    );
  },

  async create(input: {
    name: string;
    muscleGroup: MuscleGroup;
    muscleSubgroup?: ArmSubgroup | null;
    exerciseType: ExerciseType;
    equipment?: string;
    weightPerDumbbell?: boolean;
  }): Promise<ExerciseRecord> {
    const db = await getDatabase();
    const now = nowUtcIso();
    const subgroup =
      input.muscleGroup === 'braco' ? (input.muscleSubgroup ?? 'biceps') : null;
    const perDumbbell =
      input.exerciseType === 'carga_reps' ? Boolean(input.weightPerDumbbell) : false;

    const record: ExerciseRecord = {
      id: createId(),
      name: input.name.trim(),
      muscleGroup: input.muscleGroup,
      muscleSubgroup: subgroup,
      exerciseType: input.exerciseType,
      equipment: input.equipment?.trim() ?? '',
      weightPerDumbbell: perDumbbell,
      imageUri: null,
      imageEndUri: null,
      isCustom: true,
      archived: false,
      createdAt: now,
      updatedAt: now,
    };

    await db.runAsync(
      `INSERT INTO exercises (
        id, name, muscle_group, muscle_subgroup, exercise_type,
        equipment, weight_per_dumbbell, image_uri, image_end_uri,
        is_custom, archived, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, 1, 0, ?, ?);`,
      [
        record.id,
        record.name,
        record.muscleGroup,
        record.muscleSubgroup,
        record.exerciseType,
        record.equipment,
        record.weightPerDumbbell ? 1 : 0,
        record.createdAt,
        record.updatedAt,
      ],
    );

    return record;
  },

  async update(
    id: string,
    input: {
      name: string;
      muscleGroup: MuscleGroup;
      muscleSubgroup?: ArmSubgroup | null;
      exerciseType: ExerciseType;
      equipment?: string;
      weightPerDumbbell?: boolean;
    },
  ): Promise<ExerciseRecord> {
    const db = await getDatabase();
    const current = await this.getById(id);
    if (!current || !current.isCustom) {
      throw new Error('Somente exercícios próprios podem ser editados.');
    }

    const used = await this.isUsed(id);
    const nextType = used ? current.exerciseType : input.exerciseType;
    const nextPerDumbbell = used
      ? current.weightPerDumbbell
      : nextType === 'carga_reps'
        ? Boolean(input.weightPerDumbbell)
        : false;
    const nextSubgroup =
      input.muscleGroup === 'braco' ? (input.muscleSubgroup ?? 'biceps') : null;
    const now = nowUtcIso();

    await db.runAsync(
      `UPDATE exercises
       SET name = ?, muscle_group = ?, muscle_subgroup = ?, exercise_type = ?,
           equipment = ?, weight_per_dumbbell = ?, updated_at = ?
       WHERE id = ? AND is_custom = 1;`,
      [
        input.name.trim(),
        input.muscleGroup,
        nextSubgroup,
        nextType,
        input.equipment?.trim() ?? '',
        nextPerDumbbell ? 1 : 0,
        now,
        id,
      ],
    );

    return {
      ...current,
      name: input.name.trim(),
      muscleGroup: input.muscleGroup,
      muscleSubgroup: nextSubgroup,
      exerciseType: nextType,
      equipment: input.equipment?.trim() ?? '',
      weightPerDumbbell: nextPerDumbbell,
      updatedAt: now,
    };
  },

  async hideCatalogExercise(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE exercises SET archived = 1, updated_at = ? WHERE id = ? AND is_custom = 0;`,
      [nowUtcIso(), id],
    );
  },

  async restore(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE exercises SET archived = 0, updated_at = ? WHERE id = ?;`,
      [nowUtcIso(), id],
    );
  },

  async archiveOrDelete(id: string): Promise<'archived' | 'deleted'> {
    const db = await getDatabase();
    const current = await this.getById(id);
    if (!current) {
      return 'deleted';
    }

    if (!current.isCustom) {
      await this.hideCatalogExercise(id);
      return 'archived';
    }

    const used = await this.isUsed(id);
    if (used) {
      await db.runAsync(
        `UPDATE exercises SET archived = 1, updated_at = ? WHERE id = ?;`,
        [nowUtcIso(), id],
      );
      return 'archived';
    }

    await db.runAsync(`DELETE FROM exercises WHERE id = ? AND is_custom = 1;`, [id]);
    return 'deleted';
  },

  async listCatalogImagePaths(): Promise<string[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{ image_uri: string | null; image_end_uri: string | null }>(
      `SELECT image_uri, image_end_uri FROM exercises WHERE image_uri IS NOT NULL OR image_end_uri IS NOT NULL;`,
    );

    const unique = new Set<string>();
    for (const row of rows) {
      if (row.image_uri) unique.add(row.image_uri);
      if (row.image_end_uri) unique.add(row.image_end_uri);
    }
    return Array.from(unique);
  },
};
