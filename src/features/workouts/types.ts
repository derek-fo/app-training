import type {
  ExerciseRecord,
  ExerciseType,
  MuscleGroup,
  RoutineRecord,
  RoutineSetRecord,
  SetKind,
  WorkoutBuilderStep,
} from '@/db/types';

export interface SaveRoutineSetInput {
  setKind: SetKind;
  weightKg: number | null;
  reps: number | null;
  durationSeconds: number | null;
}

export interface SaveRoutineExerciseInput {
  exerciseId: string;
  restSeconds: number;
  sets: SaveRoutineSetInput[];
}

export interface SaveRoutineInput {
  name: string;
  exercises: SaveRoutineExerciseInput[];
}

export interface RoutineSummary {
  routine: RoutineRecord;
  exerciseCount: number;
  workingSetsCount: number;
  warmupSetsCount: number;
  muscleGroups: MuscleGroup[];
  hasCompletedSession: boolean;
}

export interface RoutineExerciseDetail {
  id: string;
  routineId: string;
  exerciseId: string;
  sortOrder: number;
  restSeconds: number;
  exercise: ExerciseRecord;
  sets: RoutineSetRecord[];
}

export interface RoutineDetail {
  routine: RoutineRecord;
  exercises: RoutineExerciseDetail[];
  hasCompletedSession: boolean;
}

export interface DraftSetItem {
  clientId: string;
  setKind: SetKind;
  weightText: string;
  repsText: string;
  durationText: string;
}

export interface DraftExerciseItem {
  clientId: string;
  exerciseId: string;
  exerciseNameSnapshot: string;
  exerciseTypeSnapshot: ExerciseType;
  restSecondsText: string;
  sets: DraftSetItem[];
}

export interface RoutineDraftPayload {
  selectedGroups: MuscleGroup[];
  name: string;
  items: DraftExerciseItem[];
}

export interface RoutineDraftRecord {
  draftKey: string;
  routineId: string | null;
  currentStep: WorkoutBuilderStep;
  payload: RoutineDraftPayload;
  updatedAt: string;
}
