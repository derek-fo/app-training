import type { SQLiteDatabase } from 'expo-sqlite';
import catalogV1 from '@/data/catalogo-v1.json';
import { nowUtcIso } from '@/db/utils';

export const CURRENT_DB_VERSION = 3;

export async function migrateDatabaseIfNeeded(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version;');
  let currentVersion = row?.user_version ?? 0;

  if (currentVersion >= CURRENT_DB_VERSION) {
    return;
  }

  await db.withTransactionAsync(async () => {
    if (currentVersion < 1) {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          password_salt TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS settings (
          id TEXT PRIMARY KEY NOT NULL CHECK (id = 'default'),
          default_rest_seconds INTEGER NOT NULL DEFAULT 90 CHECK (default_rest_seconds >= 0),
          progression_reps_threshold INTEGER NOT NULL DEFAULT 12 CHECK (progression_reps_threshold >= 1),
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS weekly_goals (
          id TEXT PRIMARY KEY NOT NULL,
          target_days INTEGER NOT NULL CHECK (target_days BETWEEN 1 AND 7),
          effective_week_start TEXT NOT NULL UNIQUE,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS exercises (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          muscle_group TEXT NOT NULL CHECK (
            muscle_group IN ('peito', 'costas', 'ombro', 'braco', 'perna', 'core')
          ),
          muscle_subgroup TEXT CHECK (
            (muscle_group = 'braco' AND muscle_subgroup IN ('biceps', 'triceps'))
            OR (muscle_group != 'braco' AND muscle_subgroup IS NULL)
          ),
          exercise_type TEXT NOT NULL CHECK (
            exercise_type IN ('carga_reps', 'peso_corporal', 'tempo')
          ),
          equipment TEXT NOT NULL DEFAULT '',
          weight_per_dumbbell INTEGER NOT NULL DEFAULT 0 CHECK (weight_per_dumbbell IN (0, 1)),
          image_uri TEXT,
          is_custom INTEGER NOT NULL DEFAULT 0 CHECK (is_custom IN (0, 1)),
          archived INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1)),
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS routines (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          sequence_order INTEGER NOT NULL DEFAULT 0,
          archived INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1)),
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS routine_exercises (
          id TEXT PRIMARY KEY NOT NULL,
          routine_id TEXT NOT NULL,
          exercise_id TEXT NOT NULL,
          sort_order INTEGER NOT NULL,
          rest_seconds INTEGER NOT NULL DEFAULT 90 CHECK (rest_seconds >= 0),
          FOREIGN KEY (routine_id) REFERENCES routines(id) ON DELETE CASCADE,
          FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE RESTRICT
        );

        CREATE TABLE IF NOT EXISTS routine_sets (
          id TEXT PRIMARY KEY NOT NULL,
          routine_exercise_id TEXT NOT NULL,
          sort_order INTEGER NOT NULL,
          set_kind TEXT NOT NULL DEFAULT 'working' CHECK (set_kind IN ('warmup', 'working')),
          weight_kg REAL CHECK (weight_kg IS NULL OR weight_kg >= 0),
          reps INTEGER CHECK (reps IS NULL OR reps >= 0),
          duration_seconds INTEGER CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
          FOREIGN KEY (routine_exercise_id) REFERENCES routine_exercises(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS cycle_entries (
          id TEXT PRIMARY KEY NOT NULL,
          cycle_number INTEGER NOT NULL DEFAULT 1 CHECK (cycle_number >= 1),
          routine_id TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'done', 'skipped')),
          updated_at TEXT NOT NULL,
          UNIQUE (cycle_number, routine_id),
          FOREIGN KEY (routine_id) REFERENCES routines(id) ON DELETE RESTRICT
        );

        CREATE TABLE IF NOT EXISTS workout_sessions (
          id TEXT PRIMARY KEY NOT NULL,
          routine_id TEXT,
          name_snapshot TEXT NOT NULL,
          started_at TEXT NOT NULL,
          ended_at TEXT,
          status TEXT NOT NULL DEFAULT 'in_progress' CHECK (
            status IN ('in_progress', 'completed', 'discarded')
          ),
          FOREIGN KEY (routine_id) REFERENCES routines(id) ON DELETE RESTRICT
        );

        CREATE TABLE IF NOT EXISTS session_exercises (
          id TEXT PRIMARY KEY NOT NULL,
          session_id TEXT NOT NULL,
          exercise_id TEXT NOT NULL,
          exercise_name_snapshot TEXT NOT NULL,
          exercise_type_snapshot TEXT NOT NULL CHECK (
            exercise_type_snapshot IN ('carga_reps', 'peso_corporal', 'tempo')
          ),
          weight_per_dumbbell_snapshot INTEGER NOT NULL DEFAULT 0 CHECK (
            weight_per_dumbbell_snapshot IN (0, 1)
          ),
          sort_order INTEGER NOT NULL,
          FOREIGN KEY (session_id) REFERENCES workout_sessions(id) ON DELETE CASCADE,
          FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE RESTRICT
        );

        CREATE TABLE IF NOT EXISTS session_sets (
          id TEXT PRIMARY KEY NOT NULL,
          session_exercise_id TEXT NOT NULL,
          sort_order INTEGER NOT NULL,
          set_kind TEXT NOT NULL DEFAULT 'working' CHECK (set_kind IN ('warmup', 'working')),
          weight_kg REAL CHECK (weight_kg IS NULL OR weight_kg >= 0),
          reps INTEGER CHECK (reps IS NULL OR reps >= 0),
          duration_seconds INTEGER CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
          completed_at TEXT,
          FOREIGN KEY (session_exercise_id) REFERENCES session_exercises(id) ON DELETE CASCADE
        );

        -- Regra: apenas uma sessão em andamento por vez
        CREATE UNIQUE INDEX IF NOT EXISTS idx_single_in_progress_session
          ON workout_sessions(status)
          WHERE status = 'in_progress';

        -- Índices para consultas frequentes
        CREATE INDEX IF NOT EXISTS idx_routine_exercises_routine
          ON routine_exercises(routine_id, sort_order);

        CREATE INDEX IF NOT EXISTS idx_routine_sets_exercise
          ON routine_sets(routine_exercise_id, sort_order);

        CREATE INDEX IF NOT EXISTS idx_session_exercises_session
          ON session_exercises(session_id, sort_order);

        CREATE INDEX IF NOT EXISTS idx_session_sets_exercise
          ON session_sets(session_exercise_id, sort_order);

        CREATE INDEX IF NOT EXISTS idx_workout_sessions_started_at
          ON workout_sessions(started_at DESC);

        -- Regra: exercício já usado nunca é apagado (deve ser arquivado)
        CREATE TRIGGER IF NOT EXISTS trg_prevent_delete_used_exercise
        BEFORE DELETE ON exercises
        WHEN EXISTS (SELECT 1 FROM routine_exercises WHERE exercise_id = OLD.id)
          OR EXISTS (SELECT 1 FROM session_exercises WHERE exercise_id = OLD.id)
        BEGIN
          SELECT RAISE(ABORT, 'Exercicio ja utilizado deve ser arquivado, nao apagado');
        END;

        -- Regra: rotina já usada nunca é apagada (deve ser arquivada)
        CREATE TRIGGER IF NOT EXISTS trg_prevent_delete_used_routine
        BEFORE DELETE ON routines
        WHEN EXISTS (SELECT 1 FROM workout_sessions WHERE routine_id = OLD.id)
          OR EXISTS (SELECT 1 FROM cycle_entries WHERE routine_id = OLD.id)
        BEGIN
          SELECT RAISE(ABORT, 'Rotina ja utilizada deve ser arquivada, nao apagada');
        END;
      `);

      const now = nowUtcIso();
      await db.runAsync(
        `INSERT OR IGNORE INTO settings (id, default_rest_seconds, progression_reps_threshold, updated_at)
         VALUES ('default', 90, 12, ?);`,
        [now],
      );

      currentVersion = 1;
    }

    if (currentVersion < 2) {
      await db.execAsync(`
        ALTER TABLE exercises ADD COLUMN image_end_uri TEXT;
      `);

      const now = nowUtcIso();
      for (const item of catalogV1) {
        const startPath = item.imagens?.[0] ?? null;
        const endPath = item.imagens?.[1] ?? null;
        await db.runAsync(
          `INSERT OR IGNORE INTO exercises (
            id, name, muscle_group, muscle_subgroup, exercise_type,
            equipment, weight_per_dumbbell, image_uri, image_end_uri,
            is_custom, archived, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?);`,
          [
            item.id,
            item.nome,
            item.grupo,
            item.subgrupo,
            item.tipo,
            item.equipamento,
            item.pesoPorHalter ? 1 : 0,
            startPath,
            endPath,
            now,
            now,
          ],
        );
      }

      currentVersion = 2;
    }

    if (currentVersion < 3) {
      await db.execAsync(`
        DROP TRIGGER IF EXISTS trg_prevent_delete_used_routine;

        -- RN-67: somente rotina com pelo menos uma sessao finalizada e bloqueada contra exclusao
        CREATE TRIGGER trg_prevent_delete_used_routine
        BEFORE DELETE ON routines
        WHEN EXISTS (
          SELECT 1 FROM workout_sessions
          WHERE routine_id = OLD.id AND status = 'completed'
        )
        BEGIN
          SELECT RAISE(ABORT, 'Rotina ja finalizada deve ser arquivada, nao apagada');
        END;

        -- RN-67: estar no ciclo ou ter sessao descartada nao impede excluir rotina nunca feita
        CREATE TRIGGER trg_cleanup_uncompleted_routine_refs
        BEFORE DELETE ON routines
        WHEN NOT EXISTS (
          SELECT 1 FROM workout_sessions
          WHERE routine_id = OLD.id AND status = 'completed'
        )
        BEGIN
          DELETE FROM cycle_entries WHERE routine_id = OLD.id;
          UPDATE workout_sessions
          SET routine_id = NULL
          WHERE routine_id = OLD.id AND status = 'discarded';
        END;

        -- RN-69 e RN-78: rascunhos de treino novo ('new') e de edicao ('edit:<routine_id>')
        CREATE TABLE IF NOT EXISTS routine_drafts (
          draft_key TEXT PRIMARY KEY NOT NULL,
          routine_id TEXT UNIQUE,
          current_step TEXT NOT NULL CHECK (
            current_step IN ('groups', 'exercises', 'sets', 'name')
          ),
          payload_json TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          FOREIGN KEY (routine_id) REFERENCES routines(id) ON DELETE CASCADE
        );
      `);

      currentVersion = 3;
    }

    await db.execAsync(`PRAGMA user_version = ${CURRENT_DB_VERSION};`);
  });
}
