export type WorkoutModality = 'academia' | 'crossfit' | 'hyrox' | 'funcional';
export type WorkoutStatus = 'completed' | 'today' | 'scheduled';
export type FilterTab = 'todos' | 'academia' | 'hibrido';

export interface ExercisePreview {
  name: string;
  target: string;
  done?: boolean;
}

export interface WorkoutItem {
  id: string;
  code: string;
  dayId: string;
  dateLabel: string;
  title: string;
  subtitle: string;
  modality: WorkoutModality;
  formatTag: string;
  status: WorkoutStatus;
  assignedBy?: string;
  durationMin: number;
  metricA: { label: string; value: string };
  metricB: { label: string; value: string };
  xp: number;
  exercises: ExercisePreview[];
}

export interface TimelineDay {
  id: string;
  weekday: string;
  dayNumber: string;
  dateCode: string;
  relation: 'past' | 'today' | 'future';
  status: 'completed' | 'today' | 'scheduled' | 'rest';
}

export const TIMELINE_DAYS: TimelineDay[] = [
  { id: 'd-06', weekday: 'SÁB', dayNumber: '06', dateCode: '06.12', relation: 'past', status: 'completed' },
  { id: 'd-07', weekday: 'DOM', dayNumber: '07', dateCode: '07.12', relation: 'past', status: 'completed' },
  { id: 'd-08', weekday: 'SEG', dayNumber: '08', dateCode: '08.12', relation: 'today', status: 'today' },
  { id: 'd-09', weekday: 'TER', dayNumber: '09', dateCode: '09.12', relation: 'future', status: 'scheduled' },
  { id: 'd-10', weekday: 'QUA', dayNumber: '10', dateCode: '10.12', relation: 'future', status: 'scheduled' },
  { id: 'd-11', weekday: 'QUI', dayNumber: '11', dateCode: '11.12', relation: 'future', status: 'rest' },
  { id: 'd-12', weekday: 'SEX', dayNumber: '12', dateCode: '12.12', relation: 'future', status: 'scheduled' },
];

export const MOCK_WORKOUTS: WorkoutItem[] = [
  {
    id: 'w-01',
    code: 'SES // 052',
    dayId: 'd-06',
    dateLabel: 'SÁB 06.12',
    title: 'HYROX SIM // ESTAÇÕES',
    subtitle: 'Simulado parcial de 4 estações com transições rápidas',
    modality: 'hyrox',
    formatTag: 'FOR TIME',
    status: 'completed',
    assignedBy: 'Coach Rafael',
    durationMin: 46,
    metricA: { label: 'ESTAÇÕES', value: '04' },
    metricB: { label: 'DISTÂNCIA', value: '4.2 KM' },
    xp: 420,
    exercises: [
      { name: 'SkiErg 1000m', target: '3:52 · Zona 4', done: true },
      { name: 'Sled Push 50m', target: '125 kg · 4 blocos', done: true },
      { name: 'Burpee Broad Jump', target: '80 m · contínuo', done: true },
    ],
  },
  {
    id: 'w-02',
    code: 'SES // 053',
    dayId: 'd-07',
    dateLabel: 'DOM 07.12',
    title: 'MOBILIDADE & CORE',
    subtitle: 'Recuperação ativa + estabilidade lombar e ombro',
    modality: 'funcional',
    formatTag: 'EMOM 24’',
    status: 'completed',
    durationMin: 30,
    metricA: { label: 'ROUNDS', value: '24' },
    metricB: { label: 'ESFORÇO', value: 'RPE 6' },
    xp: 210,
    exercises: [
      { name: 'Hollow Hold + Deadbug', target: '45s ON / 15s OFF', done: true },
      { name: 'Farmer Carry Unilateral', target: '24 kg · 40m', done: true },
      { name: 'Kettlebell Windmill', target: '3 x 8 cada lado', done: true },
    ],
  },
  {
    id: 'w-03',
    code: 'SES // 054',
    dayId: 'd-08',
    dateLabel: 'HOJE · 08.12',
    title: 'COSTAS & BÍCEPS — FORÇA',
    subtitle: 'Progressão de carga em puxadas verticais e remadas',
    modality: 'academia',
    formatTag: 'FORÇA',
    status: 'today',
    assignedBy: 'Coach Rafael',
    durationMin: 58,
    metricA: { label: 'SÉRIES', value: '22' },
    metricB: { label: 'VOL. ALVO', value: '9.4 T' },
    xp: 350,
    exercises: [
      { name: 'Barra Fixa Pronada', target: '3 x 8–Máx · 2m', done: true },
      { name: 'Puxada Alta Fechada', target: '4 x 10 · 85 kg', done: false },
      { name: 'Remada Curvada Barra', target: '4 x 8 · 80 kg', done: false },
    ],
  },
  {
    id: 'w-04',
    code: 'SES // 055',
    dayId: 'd-09',
    dateLabel: 'TER 09.12',
    title: 'WOD // ENGINE 20',
    subtitle: 'Capacidade metabólica com remo, wall balls e kettlebell',
    modality: 'crossfit',
    formatTag: 'AMRAP 20’',
    status: 'scheduled',
    durationMin: 40,
    metricA: { label: 'TIME CAP', value: '20 MIN' },
    metricB: { label: 'META', value: '6 RDS' },
    xp: 380,
    exercises: [
      { name: 'Remo Concept2', target: '15 cal · ritmo forte' },
      { name: 'Wall Ball Shots', target: '15 reps · 9 kg' },
      { name: 'American KB Swing', target: '12 reps · 20 kg' },
    ],
  },
  {
    id: 'w-05',
    code: 'SES // 056',
    dayId: 'd-10',
    dateLabel: 'QUA 10.12',
    title: 'PERNAS — POTÊNCIA',
    subtitle: 'Agachamento livre + cadeia posterior + explosão',
    modality: 'academia',
    formatTag: 'FORÇA PURA',
    status: 'scheduled',
    assignedBy: 'Coach Rafael',
    durationMin: 72,
    metricA: { label: 'SÉRIES', value: '24' },
    metricB: { label: 'VOL. ALVO', value: '12.1 T' },
    xp: 410,
    exercises: [
      { name: 'Agachamento Livre', target: '5 x 5 · 110 kg' },
      { name: 'Terra Romeno', target: '4 x 8 · 95 kg' },
      { name: 'Passada Búlgara', target: '3 x 10 · 22 kg' },
    ],
  },
  {
    id: 'w-06',
    code: 'SES // 057',
    dayId: 'd-12',
    dateLabel: 'SEX 12.12',
    title: 'PEITO, OMBRO & TRÍCEPS',
    subtitle: 'Push day completo + finisher metabólico de 8 minutos',
    modality: 'academia',
    formatTag: 'PUSH // METCON',
    status: 'scheduled',
    durationMin: 64,
    metricA: { label: 'SÉRIES', value: '23' },
    metricB: { label: 'VOL. ALVO', value: '8.8 T' },
    xp: 360,
    exercises: [
      { name: 'Supino Reto Barra', target: '4 x 6 · 90 kg' },
      { name: 'Desenvolvimento Halter', target: '4 x 10 · 26 kg' },
      { name: 'Finisher: Push-up + Dip', target: 'EMOM 8’ · corporal' },
    ],
  },
];

export const MODALITY_LABEL: Record<WorkoutModality, string> = {
  academia: 'ACADEMIA',
  crossfit: 'CROSSFIT',
  hyrox: 'HYROX',
  funcional: 'FUNCIONAL',
};

export function matchesFilter(modality: WorkoutModality, filter: FilterTab): boolean {
  if (filter === 'todos') return true;
  if (filter === 'academia') return modality === 'academia';
  return modality === 'crossfit' || modality === 'hyrox' || modality === 'funcional';
}
