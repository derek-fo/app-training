import type { WorkoutModality } from '@/data/mockWorkouts';

export type MuscleGroup =
  | 'Peito'
  | 'Costas'
  | 'Pernas'
  | 'Ombro'
  | 'Braços'
  | 'Core'
  | 'Cardio / Erg'
  | 'Hyrox / Sled';

export interface ExerciseCatalogItem {
  id: string;
  name: string;
  group: MuscleGroup;
  modality: WorkoutModality;
  defaultTarget: string;
  equipment: string;
}

export const EXERCISE_CATALOG: ExerciseCatalogItem[] = [
  // Academia
  { id: 'ex-01', name: 'Supino Reto Barra', group: 'Peito', modality: 'academia', defaultTarget: '4 x 8 · 80 kg', equipment: 'Barra' },
  { id: 'ex-02', name: 'Supino Inclinado Halter', group: 'Peito', modality: 'academia', defaultTarget: '4 x 10 · 28 kg', equipment: 'Halteres' },
  { id: 'ex-03', name: 'Barra Fixa Pronada', group: 'Costas', modality: 'academia', defaultTarget: '3 x 8–Máx · 2m', equipment: 'Barra Fixa' },
  { id: 'ex-04', name: 'Puxada Alta Fechada', group: 'Costas', modality: 'academia', defaultTarget: '4 x 10 · 85 kg', equipment: 'Polia' },
  { id: 'ex-05', name: 'Remada Curvada Barra', group: 'Costas', modality: 'academia', defaultTarget: '4 x 8 · 80 kg', equipment: 'Barra' },
  { id: 'ex-06', name: 'Agachamento Livre', group: 'Pernas', modality: 'academia', defaultTarget: '5 x 5 · 110 kg', equipment: 'Barra' },
  { id: 'ex-07', name: 'Levantamento Terra Romeno', group: 'Pernas', modality: 'academia', defaultTarget: '4 x 8 · 95 kg', equipment: 'Barra' },
  { id: 'ex-08', name: 'Passada Búlgara', group: 'Pernas', modality: 'academia', defaultTarget: '3 x 10 · 22 kg', equipment: 'Halteres' },
  { id: 'ex-09', name: 'Desenvolvimento Militar', group: 'Ombro', modality: 'academia', defaultTarget: '4 x 8 · 50 kg', equipment: 'Barra' },
  { id: 'ex-10', name: 'Elevação Lateral', group: 'Ombro', modality: 'academia', defaultTarget: '4 x 12 · 14 kg', equipment: 'Halteres' },
  { id: 'ex-11', name: 'Rosca Direta Barra W', group: 'Braços', modality: 'academia', defaultTarget: '3 x 10 · 34 kg', equipment: 'Barra W' },
  { id: 'ex-12', name: 'Tríceps Corda Polia', group: 'Braços', modality: 'academia', defaultTarget: '3 x 12 · 35 kg', equipment: 'Polia' },

  // CrossFit
  { id: 'ex-13', name: 'Remo Concept2', group: 'Cardio / Erg', modality: 'crossfit', defaultTarget: '15 cal · ritmo forte', equipment: 'Remo' },
  { id: 'ex-14', name: 'Wall Ball Shots', group: 'Pernas', modality: 'crossfit', defaultTarget: '15 reps · 9 kg', equipment: 'Med Ball' },
  { id: 'ex-15', name: 'American Kettlebell Swing', group: 'Core', modality: 'crossfit', defaultTarget: '12 reps · 20 kg', equipment: 'Kettlebell' },
  { id: 'ex-16', name: 'Box Jump', group: 'Pernas', modality: 'crossfit', defaultTarget: '12 reps · 60 cm', equipment: 'Caixa' },
  { id: 'ex-17', name: 'Thruster Barra', group: 'Ombro', modality: 'crossfit', defaultTarget: '10 reps · 43 kg', equipment: 'Barra' },

  // Hyrox
  { id: 'ex-18', name: 'SkiErg 1000m', group: 'Cardio / Erg', modality: 'hyrox', defaultTarget: '1000m · Zona 4', equipment: 'SkiErg' },
  { id: 'ex-19', name: 'Sled Push 50m', group: 'Hyrox / Sled', modality: 'hyrox', defaultTarget: '50m · 125 kg', equipment: 'Trenó' },
  { id: 'ex-20', name: 'Sled Pull 50m', group: 'Hyrox / Sled', modality: 'hyrox', defaultTarget: '50m · 100 kg', equipment: 'Trenó + Corda' },
  { id: 'ex-21', name: 'Burpee Broad Jump', group: 'Hyrox / Sled', modality: 'hyrox', defaultTarget: '80m · contínuo', equipment: 'Peso Corporal' },
  { id: 'ex-22', name: 'Farmers Carry 200m', group: 'Hyrox / Sled', modality: 'hyrox', defaultTarget: '200m · 2 x 24 kg', equipment: 'Kettlebells' },

  // Funcional
  { id: 'ex-23', name: 'Hollow Hold + Deadbug', group: 'Core', modality: 'funcional', defaultTarget: '45s ON / 15s OFF', equipment: 'Colchonete' },
  { id: 'ex-24', name: 'Kettlebell Windmill', group: 'Core', modality: 'funcional', defaultTarget: '3 x 8 cada lado', equipment: 'Kettlebell' },
];

export interface WorkoutTemplate {
  id: string;
  code: string;
  title: string;
  modality: WorkoutModality;
  formatTag: string;
  durationMin: number;
  source: 'personal-own' | 'from-trainer' | 'trainer-template';
  assignedBy?: string;
  assignedCount?: number;
  exercises: { name: string; target: string }[];
}

export const INITIAL_OWN_WORKOUTS: WorkoutTemplate[] = [
  {
    id: 'own-01',
    code: 'TRN // 01',
    title: 'WOD // ENGINE 20',
    modality: 'crossfit',
    formatTag: 'AMRAP 20’',
    durationMin: 40,
    source: 'personal-own',
    exercises: [
      { name: 'Remo Concept2', target: '15 cal · ritmo forte' },
      { name: 'Wall Ball Shots', target: '15 reps · 9 kg' },
      { name: 'American Kettlebell Swing', target: '12 reps · 20 kg' },
    ],
  },
  {
    id: 'own-02',
    code: 'TRN // 02',
    title: 'PEITO, OMBRO & TRÍCEPS',
    modality: 'academia',
    formatTag: 'FORÇA // PUSH',
    durationMin: 60,
    source: 'personal-own',
    exercises: [
      { name: 'Supino Reto Barra', target: '4 x 8 · 80 kg' },
      { name: 'Desenvolvimento Militar', target: '4 x 8 · 50 kg' },
      { name: 'Tríceps Corda Polia', target: '3 x 12 · 35 kg' },
    ],
  },
];

export const ASSIGNED_FROM_TRAINER: WorkoutTemplate[] = [
  {
    id: 'coach-01',
    code: 'PRO // 01',
    title: 'COSTAS & BÍCEPS — FORÇA',
    modality: 'academia',
    formatTag: 'FORÇA',
    durationMin: 58,
    source: 'from-trainer',
    assignedBy: 'Coach Rafael',
    exercises: [
      { name: 'Barra Fixa Pronada', target: '3 x 8–Máx · 2m' },
      { name: 'Puxada Alta Fechada', target: '4 x 10 · 85 kg' },
      { name: 'Remada Curvada Barra', target: '4 x 8 · 80 kg' },
      { name: 'Rosca Direta Barra W', target: '3 x 10 · 34 kg' },
    ],
  },
  {
    id: 'coach-02',
    code: 'PRO // 02',
    title: 'HYROX SIM // ESTAÇÕES',
    modality: 'hyrox',
    formatTag: 'FOR TIME',
    durationMin: 46,
    source: 'from-trainer',
    assignedBy: 'Coach Rafael',
    exercises: [
      { name: 'SkiErg 1000m', target: '1000m · Zona 4' },
      { name: 'Sled Push 50m', target: '50m · 125 kg' },
      { name: 'Burpee Broad Jump', target: '80m · contínuo' },
      { name: 'Farmers Carry 200m', target: '200m · 2 x 24 kg' },
    ],
  },
  {
    id: 'coach-03',
    code: 'PRO // 03',
    title: 'PERNAS — POTÊNCIA',
    modality: 'academia',
    formatTag: 'FORÇA PURA',
    durationMin: 70,
    source: 'from-trainer',
    assignedBy: 'Coach Rafael',
    exercises: [
      { name: 'Agachamento Livre', target: '5 x 5 · 110 kg' },
      { name: 'Levantamento Terra Romeno', target: '4 x 8 · 95 kg' },
      { name: 'Passada Búlgara', target: '3 x 10 · 22 kg' },
    ],
  },
];

export interface TrainerStudent {
  id: string;
  code: string;
  name: string;
  focus: string;
  adherencePct: number;
  streakDays: number;
  lastSession: string;
  nextWorkout: string;
}

export const INITIAL_STUDENTS: TrainerStudent[] = [
  {
    id: 'stu-01',
    code: 'ALU // 01',
    name: 'Lucas Andrade',
    focus: 'Híbrido · Academia + Hyrox',
    adherencePct: 92,
    streakDays: 12,
    lastSession: 'Hyrox Sim · ontem',
    nextWorkout: 'Costas & Bíceps — Força',
  },
  {
    id: 'stu-02',
    code: 'ALU // 02',
    name: 'Mariana Costa',
    focus: 'Academia · Hipertrofia',
    adherencePct: 85,
    streakDays: 7,
    lastSession: 'Inferiores B · há 2d',
    nextWorkout: 'Push / Ombro',
  },
  {
    id: 'stu-03',
    code: 'ALU // 03',
    name: 'Pedro Henrique',
    focus: 'CrossFit · Engine & Força',
    adherencePct: 78,
    streakDays: 4,
    lastSession: 'WOD Engine 20 · há 2d',
    nextWorkout: 'Pernas — Potência',
  },
];

export const INITIAL_TRAINER_TEMPLATES: WorkoutTemplate[] = [
  {
    ...ASSIGNED_FROM_TRAINER[0],
    id: 'tpl-01',
    code: 'MOD // 01',
    source: 'trainer-template',
    assignedCount: 3,
  },
  {
    ...ASSIGNED_FROM_TRAINER[1],
    id: 'tpl-02',
    code: 'MOD // 02',
    source: 'trainer-template',
    assignedCount: 2,
  },
  {
    ...ASSIGNED_FROM_TRAINER[2],
    id: 'tpl-03',
    code: 'MOD // 03',
    source: 'trainer-template',
    assignedCount: 2,
  },
];
