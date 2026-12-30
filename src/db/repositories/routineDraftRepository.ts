import { getDatabase } from '@/db/client';
import type { WorkoutBuilderStep } from '@/db/types';
import { nowUtcIso } from '@/db/utils';
import type {
  RoutineDraftPayload,
  RoutineDraftRecord,
} from '@/features/workouts/types';

interface RoutineDraftRow {
  draft_key: string;
  routine_id: string | null;
  current_step: WorkoutBuilderStep;
  payload_json: string;
  updated_at: string;
}

export const NEW_WORKOUT_DRAFT_KEY = 'new';

export function getEditWorkoutDraftKey(routineId: string): string {
  return `edit:${routineId}`;
}

function mapDraftRow(row: RoutineDraftRow): RoutineDraftRecord | null {
  try {
    const parsed = JSON.parse(row.payload_json) as RoutineDraftPayload;
    if (
      !parsed ||
      !Array.isArray(parsed.selectedGroups) ||
      typeof parsed.name !== 'string' ||
      !Array.isArray(parsed.items)
    ) {
      return null;
    }
    return {
      draftKey: row.draft_key,
      routineId: row.routine_id,
      currentStep: row.current_step,
      payload: parsed,
      updatedAt: row.updated_at,
    };
  } catch {
    return null;
  }
}

export const routineDraftRepository = {
  async getByKey(draftKey: string): Promise<RoutineDraftRecord | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<RoutineDraftRow>(
      `SELECT * FROM routine_drafts WHERE draft_key = ? LIMIT 1;`,
      [draftKey],
    );
    if (!row) return null;
    return mapDraftRow(row);
  },

  async getNewDraft(): Promise<RoutineDraftRecord | null> {
    return this.getByKey(NEW_WORKOUT_DRAFT_KEY);
  },

  async getEditDraft(routineId: string): Promise<RoutineDraftRecord | null> {
    return this.getByKey(getEditWorkoutDraftKey(routineId));
  },

  async saveDraft(input: {
    draftKey: string;
    routineId: string | null;
    currentStep: WorkoutBuilderStep;
    payload: RoutineDraftPayload;
  }): Promise<void> {
    const db = await getDatabase();
    const now = nowUtcIso();
    const payloadJson = JSON.stringify(input.payload);

    await db.runAsync(
      `INSERT INTO routine_drafts (draft_key, routine_id, current_step, payload_json, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(draft_key) DO UPDATE SET
         routine_id = excluded.routine_id,
         current_step = excluded.current_step,
         payload_json = excluded.payload_json,
         updated_at = excluded.updated_at;`,
      [input.draftKey, input.routineId, input.currentStep, payloadJson, now],
    );
  },

  async deleteDraft(draftKey: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM routine_drafts WHERE draft_key = ?;`, [draftKey]);
  },

  async deleteNewDraft(): Promise<void> {
    await this.deleteDraft(NEW_WORKOUT_DRAFT_KEY);
  },

  async deleteEditDraft(routineId: string): Promise<void> {
    await this.deleteDraft(getEditWorkoutDraftKey(routineId));
  },
};
