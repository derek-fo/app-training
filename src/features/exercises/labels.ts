import type { ArmSubgroup, ExerciseType, MuscleGroup } from '@/db/types';

export const MUSCLE_GROUP_ORDER: MuscleGroup[] = [
  'peito',
  'costas',
  'ombro',
  'braco',
  'perna',
  'core',
];

export const MUSCLE_GROUP_LABEL: Record<MuscleGroup, string> = {
  peito: 'Peito',
  costas: 'Costas',
  ombro: 'Ombro',
  braco: 'Braço',
  perna: 'Perna',
  core: 'Core',
};

export const ARM_SUBGROUP_LABEL: Record<ArmSubgroup, string> = {
  biceps: 'Bíceps',
  triceps: 'Tríceps',
};

export const EXERCISE_TYPE_LABEL: Record<ExerciseType, string> = {
  carga_reps: 'Carga + reps',
  peso_corporal: 'Peso do corpo',
  tempo: 'Tempo',
};

export const EXERCISE_TYPE_OPTIONS: { id: ExerciseType; label: string }[] = [
  { id: 'carga_reps', label: 'Carga + reps' },
  { id: 'peso_corporal', label: 'Peso do corpo' },
  { id: 'tempo', label: 'Tempo' },
];
