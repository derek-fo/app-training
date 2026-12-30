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

export const WORKOUT_LIMITS = {
  MAX_WEIGHT_KG: 999.99,
  MAX_WEIGHT_DECIMALS: 2,
  MIN_REPS: 1,
  MAX_REPS: 999,
  MIN_DURATION_SECONDS: 1,
  MAX_SAFE_DURATION_SECONDS: Number.MAX_SAFE_INTEGER,
  MIN_REST_SECONDS: 0,
  MAX_REST_SECONDS: 3600,
  MIN_NAME_LENGTH: 1,
  MAX_NAME_LENGTH: 60,
} as const;

export interface ParseResult<T> {
  ok: boolean;
  value: T;
  error?: string;
}

export function countNameChars(raw: string): number {
  return Array.from(raw.trim()).length;
}

function numberToPlainDecimalString(value: number): string {
  const str = String(value);
  if (!/[eE]/.test(str)) {
    return str;
  }
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  const [coeffStr, expStr] = abs.toExponential().split('e');
  const exp = Number.parseInt(expStr, 10);
  const [intPart, fracPart = ''] = coeffStr.split('.');
  const digits = intPart + fracPart;
  const decimalPos = intPart.length + exp;

  if (decimalPos <= 0) {
    return `${sign}0.${'0'.repeat(-decimalPos)}${digits}`;
  }
  if (decimalPos >= digits.length) {
    return `${sign}${digits}${'0'.repeat(decimalPos - digits.length)}`;
  }
  return `${sign}${digits.slice(0, decimalPos)}.${digits.slice(decimalPos)}`;
}

export function formatWeightKg(value: number | null): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '';
  }
  return numberToPlainDecimalString(value).replace('.', ',');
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

/**
 * RN-73 / RN-80 / RN-81:
 * Kg e carga extra: 0 a 999,99 com no máximo 2 casas decimais. Vazio -> null.
 */
export function parseWeightKg(
  raw: string,
  fieldLabel: 'peso' | 'carga extra' = 'peso',
): ParseResult<number | null> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: true, value: null };
  }

  const labelCap = fieldLabel === 'carga extra' ? 'A carga extra' : 'O peso';

  if (!/^\d+([.,]\d+)?$/.test(trimmed)) {
    return {
      ok: false,
      value: null,
      error: `Informe um valor válido para ${fieldLabel} (de 0 a 999,99 kg, com até 2 casas decimais).`,
    };
  }

  const normalized = trimmed.replace(',', '.');
  const dotIdx = normalized.indexOf('.');
  if (dotIdx !== -1) {
    const decimals = normalized.slice(dotIdx + 1);
    if (decimals.length > WORKOUT_LIMITS.MAX_WEIGHT_DECIMALS) {
      return {
        ok: false,
        value: null,
        error: `${labelCap} aceita no máximo 2 casas decimais (limite de 0 a 999,99 kg).`,
      };
    }
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return {
      ok: false,
      value: null,
      error: `${labelCap} deve ficar entre 0 e 999,99 kg.`,
    };
  }

  if (parsed > WORKOUT_LIMITS.MAX_WEIGHT_KG) {
    return {
      ok: false,
      value: null,
      error: `${labelCap} deve ser no máximo 999,99 kg.`,
    };
  }

  return { ok: true, value: parsed };
}

/**
 * RN-80 / RN-81:
 * Reps: inteiro de 1 a 999. Vazio -> null. Zero não é permitido.
 */
export function parseReps(raw: string): ParseResult<number | null> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: true, value: null };
  }

  if (!/^\d+$/.test(trimmed)) {
    return {
      ok: false,
      value: null,
      error: 'Informe um número inteiro de repetições entre 1 e 999.',
    };
  }

  const canonical = trimmed.replace(/^0+/, '') || '0';
  if (canonical === '0') {
    return {
      ok: false,
      value: null,
      error: 'Repetições devem ficar entre 1 e 999.',
    };
  }

  if (canonical.length > 3) {
    return {
      ok: false,
      value: null,
      error: 'Repetições devem ficar entre 1 e 999.',
    };
  }

  const parsed = Number.parseInt(canonical, 10);
  if (
    !Number.isSafeInteger(parsed) ||
    parsed < WORKOUT_LIMITS.MIN_REPS ||
    parsed > WORKOUT_LIMITS.MAX_REPS
  ) {
    return {
      ok: false,
      value: null,
      error: 'Repetições devem ficar entre 1 e 999.',
    };
  }

  return { ok: true, value: parsed };
}

/**
 * RN-74 / RN-80 / RN-81 / E4-62 / E4-63:
 * Tempo: inteiro >= 1 segundo, sem limite superior de regra. Vazio -> null.
 * Rejeita apenas se o aparelho não conseguir armazenar o inteiro com exatidão (> MAX_SAFE_INTEGER).
 */
export function parseDurationSeconds(raw: string): ParseResult<number | null> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: true, value: null };
  }

  if (!/^\d+$/.test(trimmed)) {
    return {
      ok: false,
      value: null,
      error: 'Informe o tempo em segundos como número inteiro a partir de 1.',
    };
  }

  const canonical = trimmed.replace(/^0+/, '') || '0';
  if (canonical === '0') {
    return {
      ok: false,
      value: null,
      error: 'O tempo mínimo é de 1 segundo.',
    };
  }

  const parsed = Number(canonical);
  if (!Number.isSafeInteger(parsed) || String(parsed) !== canonical) {
    return {
      ok: false,
      value: null,
      error:
        'Este aparelho não consegue guardar um tempo tão grande com exatidão (máximo técnico: 9007199254740991 segundos).',
    };
  }

  return { ok: true, value: parsed };
}

/**
 * RN-80 / RN-81 / E4-64:
 * Descanso: inteiro de 0 a 3600 segundos (60 minutos).
 */
export function parseRestSeconds(raw: string): ParseResult<number> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: false,
      value: 0,
      error: 'Informe o tempo de descanso (de 0 a 3600 segundos).',
    };
  }

  if (!/^\d+$/.test(trimmed)) {
    return {
      ok: false,
      value: 0,
      error: 'O descanso deve ser um número inteiro entre 0 e 3600 segundos (60 minutos).',
    };
  }

  const canonical = trimmed.replace(/^0+/, '') || '0';
  if (canonical.length > 4) {
    return {
      ok: false,
      value: 0,
      error: 'O descanso deve ficar entre 0 e 3600 segundos (60 minutos).',
    };
  }

  const parsed = Number.parseInt(canonical, 10);
  if (
    !Number.isSafeInteger(parsed) ||
    parsed < WORKOUT_LIMITS.MIN_REST_SECONDS ||
    parsed > WORKOUT_LIMITS.MAX_REST_SECONDS
  ) {
    return {
      ok: false,
      value: 0,
      error: 'O descanso deve ficar entre 0 e 3600 segundos (60 minutos).',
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
  const nameLength = countNameChars(name);
  if (nameLength < WORKOUT_LIMITS.MIN_NAME_LENGTH) {
    errors.name = 'Informe o nome do treino.';
    errors.summary.push('Informe o nome do treino.');
  } else if (nameLength > WORKOUT_LIMITS.MAX_NAME_LENGTH) {
    const msg = `O nome do treino deve ter no máximo ${WORKOUT_LIMITS.MAX_NAME_LENGTH} caracteres (atual: ${nameLength}).`;
    errors.name = msg;
    errors.summary.push(msg);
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

    const appearanceMessages: string[] = [];

    const restParsed = parseRestSeconds(item.restSecondsText);
    if (!restParsed.ok && restParsed.error) {
      appearanceMessages.push(`${displayLabel}: ${restParsed.error}`);
    }

    if (item.sets.length === 0) {
      appearanceMessages.push(
        `${displayLabel}: adicione pelo menos 1 série válida.`,
      );
    } else {
      const workingCount = item.sets.filter((s) => s.setKind === 'working').length;
      if (workingCount === 0) {
        appearanceMessages.push(
          `${displayLabel}: há apenas séries de aquecimento. Marque pelo menos 1 série como válida.`,
        );
      }
    }

    const parsedSets: SaveRoutineSetInput[] = [];

    for (let idx = 0; idx < item.sets.length; idx += 1) {
      const s = item.sets[idx];
      const setTag =
        s.setKind === 'warmup'
          ? `série ${idx + 1} · aquecimento`
          : `série ${idx + 1}`;

      if (exerciseType === 'tempo') {
        const dur = parseDurationSeconds(s.durationText);
        if (!dur.ok && dur.error) {
          appearanceMessages.push(`${displayLabel} (${setTag}): ${dur.error}`);
          continue;
        }
        parsedSets.push({
          setKind: s.setKind,
          weightKg: null,
          reps: null,
          durationSeconds: dur.value,
        });
      } else {
        const weightLabel =
          exerciseType === 'peso_corporal' ? 'carga extra' : 'peso';
        const kg = parseWeightKg(s.weightText, weightLabel);
        if (!kg.ok && kg.error) {
          appearanceMessages.push(`${displayLabel} (${setTag}): ${kg.error}`);
        }

        const reps = parseReps(s.repsText);
        if (!reps.ok && reps.error) {
          appearanceMessages.push(`${displayLabel} (${setTag}): ${reps.error}`);
        }

        if (kg.ok && reps.ok) {
          parsedSets.push({
            setKind: s.setKind,
            weightKg: kg.value,
            reps: reps.value,
            durationSeconds: null,
          });
        }
      }
    }

    if (appearanceMessages.length > 0) {
      errors.itemErrors[item.clientId] = appearanceMessages.join('\n');
      for (const msg of appearanceMessages) {
        errors.summary.push(msg);
      }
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
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^\d+([.,]\d+)?$/.test(trimmed)) {
    const normalized = trimmed.replace(',', '.');
    const parsed = Number(normalized);
    if (Number.isFinite(parsed) && numberToPlainDecimalString(parsed) === normalized) {
      return normalized;
    }
  }
  return trimmed;
}

function normalizeIntForCompare(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^\d+$/.test(trimmed)) {
    return trimmed.replace(/^0+/, '') || '0';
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
