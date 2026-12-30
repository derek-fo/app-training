export type MuscleGroup = 'peito' | 'costas' | 'ombro' | 'braco' | 'perna' | 'core';
export type ArmSubgroup = 'biceps' | 'triceps';
export type ExerciseType = 'carga_reps' | 'peso_corporal' | 'tempo';
export type SetKind = 'warmup' | 'working';
export type CycleStatus = 'pending' | 'done' | 'skipped';
export type SessionStatus = 'in_progress' | 'completed' | 'discarded';
export type WorkoutBuilderStep = 'groups' | 'exercises' | 'sets' | 'name';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
  updatedAt: string;
}

export interface SettingsRecord {
  id: string;
  defaultRestSeconds: number;
  progressionRepsThreshold: number;
  updatedAt: string;
}

export interface WeeklyGoalRecord {
  id: string;
  targetDays: number;
  effectiveWeekStart: string;
  createdAt: string;
}

export interface ExerciseRecord {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  muscleSubgroup: ArmSubgroup | null;
  exerciseType: ExerciseType;
  equipment: string;
  weightPerDumbbell: boolean;
  imageUri: string | null;
  imageEndUri: string | null;
  isCustom: boolean;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RoutineRecord {
  id: string;
  name: string;
  sequenceOrder: number;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RoutineExerciseRecord {
  id: string;
  routineId: string;
  exerciseId: string;
  sortOrder: number;
  restSeconds: number;
}

export interface RoutineSetRecord {
  id: string;
  routineExerciseId: string;
  sortOrder: number;
  setKind: SetKind;
  weightKg: number | null;
  reps: number | null;
  durationSeconds: number | null;
}

export interface CycleEntryRecord {
  id: string;
  cycleNumber: number;
  routineId: string;
  status: CycleStatus;
  updatedAt: string;
}

export interface WorkoutSessionRecord {
  id: string;
  routineId: string | null;
  nameSnapshot: string;
  startedAt: string;
  endedAt: string | null;
  status: SessionStatus;
}

export interface SessionExerciseRecord {
  id: string;
  sessionId: string;
  exerciseId: string;
  exerciseNameSnapshot: string;
  exerciseTypeSnapshot: ExerciseType;
  weightPerDumbbellSnapshot: boolean;
  sortOrder: number;
}

export interface SessionSetRecord {
  id: string;
  sessionExerciseId: string;
  sortOrder: number;
  setKind: SetKind;
  weightKg: number | null;
  reps: number | null;
  durationSeconds: number | null;
  completedAt: string | null;
}
