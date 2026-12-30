import type { ExerciseRecord, ExerciseType, MuscleGroup } from '@/db/types';
import { createId } from '@/db/utils';
import type {
  DraftExerciseItem,
  DraftSetItem,
  RoutineDetail,
  RoutineDraftPayload,
  SaveRoutineExerciseInput,
  SaveRoutineInput,
  SaveRoutineSetInput,
} from '@/features/workouts/types';

export interface ParseResult<T> {
  ok: boolean;
  value: T;
  error?: string;
}

export function formatWeightKg(value: number | null): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '';
  }
  return String(value).replace('.', ',');
}

export function formatWeightKgDisplay(value: number | null): string {
  const formatted = formatWeightKg(value);
  return formatted ? `${formatted} kg` : '—';
}

export function formatDurationSecondsDisplay(value: number | null): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  return `${value} s`;
}

export function formatRestSeconds(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`;
  }
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return secs === 0 ? `${mins} min` : `${mins}m ${secs}s`;
}

export function parseWeightKg(raw: string): ParseResult<number | null> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: true, value: null };
  }

  if (!/^\d+([.,]\d+)?$/.test(trimmed)) {
    return {
      ok: false,
      value: null,
      error: 'Informe um peso válido (ex: 2,5).',
    };
  }

  const parsed = Number(trimmed.replace(',', '.'));
  if (!Number.isFinite(parsed) || parsed < 0) {
    return {
      ok: false,
      value: null,
      error: 'Informe um peso maior ou igual a zero.',
    };
  }

  return { ok: true, value: parsed };
}

export function parseOptionalNonNegativeInt(
  raw: string,
  fieldLabel: string,
): ParseResult<number | null> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: true, value: null };
  }

  if (!/^\d+$/.test(trimmed)) {
    return {
      ok: false,
      value: null,
      error: `Informe um número inteiro válido para ${fieldLabel}.`,
    };
  }

  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return {
      ok: false,
      value: null,
      error: `Informe um valor válido para ${fieldLabel}.`,
    };
  }

  return { ok: true, value: parsed };
}

export function parseRestSeconds(raw: string): ParseResult<number> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: false,
      value: 0,
      error: 'Informe o tempo de descanso em segundos.',
    };
  }

  if (!/^\d+$/.test(trimmed)) {
    return {
      ok: false,
      value: 0,
      error: 'O descanso deve ser um número inteiro em segundos.',
    };
  }

  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return {
      ok: false,
      value: 0,
      error: 'O descanso não pode ser negativo.',
    };
  }

  return { ok: true, value: parsed };
}

export function createEmptyDraftSet(setKind: 'warmup' | 'working' = 'working'): DraftSetItem {
  return {
    clientId: createId(),
    setKind,
    weightText: '',
    repsText: '',
    durationText: '',
  };
}

/**
 * RN-63: Exercício adicionado começa com 3 séries válidas, vazias.
 * RN-28: Descanso começa com o padrão do Perfil (default 90s).
 */
export function createDraftExerciseItem(
  exercise: ExerciseRecord,
  defaultRestSeconds: number,
): DraftExerciseItem {
  return {
    clientId: createId(),
    exerciseId: exercise.id,
    exerciseNameSnapshot: exercise.name,
    exerciseTypeSnapshot: exercise.exerciseType,
    restSecondsText: String(defaultRestSeconds),
    sets: [
      createEmptyDraftSet('working'),
      createEmptyDraftSet('working'),
      createEmptyDraftSet('working'),
    ],
  };
}

export function routineDetailToDraftPayload(detail: RoutineDetail): RoutineDraftPayload {
  const groupSet = new Set<MuscleGroup>();
  const items: DraftExerciseItem[] = detail.exercises.map((item) => {
    groupSet.add(item.exercise.muscleGroup);
    return {
      clientId: item.id,
      exerciseId: item.exerciseId,
      exerciseNameSnapshot: item.exercise.name,
      exerciseTypeSnapshot: item.exercise.exerciseType,
      restSecondsText: String(item.restSeconds),
      sets: item.sets.map((s) => ({
        clientId: s.id,
        setKind: s.setKind,
        weightText: formatWeightKg(s.weightKg),
        repsText: s.reps !== null ? String(s.reps) : '',
        durationText: s.durationSeconds !== null ? String(s.durationSeconds) : '',
      })),
    };
  });

  return {
    selectedGroups: Array.from(groupSet),
    name: detail.routine.name,
    items,
  };
}

/**
 * RN-79: Desmarcar na lista pede confirmação se o exercício está repetido
 * OU se tem kg, reps ou tempo preenchido em alguma série.
 */
export function shouldConfirmDeselectExercise(
  items: DraftExerciseItem[],
  exerciseId: string,
): { confirm: boolean; count: number; hasFilledValues: boolean } {
  const appearances = items.filter((item) => item.exerciseId === exerciseId);
  const count = appearances.length;
  const hasFilledValues = appearances.some((item) =>
    item.sets.some(
      (s) =>
        s.weightText.trim().length > 0 ||
        s.repsText.trim().length > 0 ||
        s.durationText.trim().length > 0,
    ),
  );

  return {
    confirm: count > 1 || hasFilledValues,
    count,
    hasFilledValues,
  };
}

export function getAppearanceLabels(items: DraftExerciseItem[]): Map<string, {
  occurrenceIndex: number;
  totalOccurrences: number;
  displayLabel: string;
}> {
  const totals = new Map<string, number>();
  for (const item of items) {
    totals.set(item.exerciseId, (totals.get(item.exerciseId) ?? 0) + 1);
  }

  const seen = new Map<string, number>();
  const result = new Map<
    string,
    { occurrenceIndex: number; totalOccurrences: number; displayLabel: string }
  >();

  for (const item of items) {
    const occ = (seen.get(item.exerciseId) ?? 0) + 1;
    seen.set(item.exerciseId, occ);
    const total = totals.get(item.exerciseId) ?? 1;
    const displayLabel =
      total > 1
        ? `${item.exerciseNameSnapshot} (${occ}ª aparição)`
        : item.exerciseNameSnapshot;
    result.set(item.clientId, {
      occurrenceIndex: occ,
      totalOccurrences: total,
      displayLabel,
    });
  }

  return result;
}

export interface WorkoutValidationErrors {
  name?: string;
  exercises?: string;
  itemErrors: Record<string, string>;
  summary: string[];
}

export function validateWorkoutDraft(
  name: string,
  items: DraftExerciseItem[],
  exercisesById: Map<string, ExerciseRecord>,
): { ok: true; data: SaveRoutineInput } | { ok: false; errors: WorkoutValidationErrors } {
  const errors: WorkoutValidationErrors = {
    itemErrors: {},
    summary: [],
  };

  const trimmedName = name.trim();
  if (!trimmedName) {
    errors.name = 'Informe o nome do treino.';
    errors.summary.push('Informe o nome do treino.');
  }

  if (items.length === 0) {
    errors.exercises = 'Adicione pelo menos 1 exercício ao treino.';
    errors.summary.push('Adicione pelo menos 1 exercício ao treino.');
  }

  const labels = getAppearanceLabels(items);
  const parsedExercises: SaveRoutineExerciseInput[] = [];

  for (const item of items) {
    const exercise = exercisesById.get(item.exerciseId);
    const exerciseType: ExerciseType =
      exercise?.exerciseType ?? item.exerciseTypeSnapshot;
    const labelInfo = labels.get(item.clientId);
    const baseName = exercise?.name ?? item.exerciseNameSnapshot;
    const displayLabel =
      labelInfo && labelInfo.totalOccurrences > 1
        ? `${baseName} (${labelInfo.occurrenceIndex}ª aparição)`
        : baseName;

    const restParsed = parseRestSeconds(item.restSecondsText);
    if (!restParsed.ok) {
      const msg = `${displayLabel}: ${restParsed.error}`;
      errors.itemErrors[item.clientId] = msg;
      errors.summary.push(msg);
      continue;
    }

    if (item.sets.length === 0) {
      const msg = `${displayLabel}: adicione pelo menos 1 série válida.`;
      errors.itemErrors[item.clientId] = msg;
      errors.summary.push(msg);
      continue;
    }

    const workingCount = item.sets.filter((s) => s.setKind === 'working').length;
    if (workingCount === 0) {
      const msg = `${displayLabel}: há apenas séries de aquecimento. Marque pelo menos 1 série como válida.`;
      errors.itemErrors[item.clientId] = msg;
      errors.summary.push(msg);
      continue;
    }

    const parsedSets: SaveRoutineSetInput[] = [];
    let setError: string | null = null;

    for (let idx = 0; idx < item.sets.length; idx += 1) {
      const s = item.sets[idx];
      if (exerciseType === 'tempo') {
        const dur = parseOptionalNonNegativeInt(s.durationText, 'tempo');
        if (!dur.ok) {
          setError = `${displayLabel} (série ${idx + 1}): ${dur.error}`;
          break;
        }
        parsedSets.push({
          setKind: s.setKind,
          weightKg: null,
          reps: null,
          durationSeconds: dur.value,
        });
      } else {
        const kg = parseWeightKg(s.weightText);
        if (!kg.ok) {
          setError = `${displayLabel} (série ${idx + 1}): ${kg.error}`;
          break;
        }
        const reps = parseOptionalNonNegativeInt(s.repsText, 'repetições');
        if (!reps.ok) {
          setError = `${displayLabel} (série ${idx + 1}): ${reps.error}`;
          break;
        }
        parsedSets.push({
          setKind: s.setKind,
          weightKg: kg.value,
          reps: reps.value,
          durationSeconds: null,
        });
      }
    }

    if (setError) {
      errors.itemErrors[item.clientId] = setError;
      errors.summary.push(setError);
      continue;
    }

    parsedExercises.push({
      exerciseId: item.exerciseId,
      restSeconds: restParsed.value,
      sets: parsedSets,
    });
  }

  if (errors.summary.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      name: trimmedName,
      exercises: parsedExercises,
    },
  };
}

function normalizeDecimalForCompare(raw: string): string {
  const parsed = parseWeightKg(raw);
  if (parsed.ok) {
    return parsed.value === null ? '' : String(parsed.value);
  }
  return raw.trim();
}

function normalizeIntForCompare(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^\d+$/.test(trimmed)) {
    return String(Number.parseInt(trimmed, 10));
  }
  return trimmed;
}

export function buildRoutineContentSignature(
  name: string,
  items: DraftExerciseItem[],
): string {
  return JSON.stringify({
    name: name.trim(),
    items: items.map((item) => ({
      exerciseId: item.exerciseId,
      rest: normalizeIntForCompare(item.restSecondsText),
      sets: item.sets.map((s) => ({
        kind: s.setKind,
        kg: normalizeDecimalForCompare(s.weightText),
        reps: normalizeIntForCompare(s.repsText),
        dur: normalizeIntForCompare(s.durationText),
      })),
    })),
  });
}

export function isNewWorkoutDirty(payload: RoutineDraftPayload): boolean {
  return (
    payload.selectedGroups.length > 0 ||
    payload.items.length > 0 ||
    payload.name.trim().length > 0
  );
}

/**
 * Reconcilia um rascunho com o estado atual dos exercícios no banco:
 * - Exercício ocultado/arquivado permanece no rascunho (RN-65 / E4-36)
 * - Exercício próprio apagado de vez sai com todas as aparições e retorna nome para aviso (E4-37)
 * - Exercício editado atualiza nome/tipo; se o tipo mudou, descarta apenas os campos incompatíveis (RN-69)
 */
export function reconcileDraftWithExercises(
  payload: RoutineDraftPayload,
  exercisesById: Map<string, ExerciseRecord>,
): {
  payload: RoutineDraftPayload;
  removedExerciseNames: string[];
} {
  const removedNames: string[] = [];
  const removedNameSet = new Set<string>();
  const reconciledItems: DraftExerciseItem[] = [];

  for (const item of payload.items) {
    const current = exercisesById.get(item.exerciseId);
    if (!current) {
      if (!removedNameSet.has(item.exerciseNameSnapshot)) {
        removedNameSet.add(item.exerciseNameSnapshot);
        removedNames.push(item.exerciseNameSnapshot);
      }
      continue;
    }

    const sets = item.sets.map((s) => {
      if (current.exerciseType === 'tempo') {
        return {
          ...s,
          weightText: '',
          repsText: '',
        };
      }
      return {
        ...s,
        durationText: '',
      };
    });

    reconciledItems.push({
      ...item,
      exerciseNameSnapshot: current.name,
      exerciseTypeSnapshot: current.exerciseType,
      sets,
    });
  }

  return {
    payload: {
      ...payload,
      items: reconciledItems,
    },
    removedExerciseNames: removedNames,
  };
}
