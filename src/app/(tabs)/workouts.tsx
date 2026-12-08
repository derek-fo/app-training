import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CheckCircle2,
  Clock,
  Copy,
  Dumbbell,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
} from 'lucide-react-native';
import { HudBadge } from '@/components/ui/HudBadge';
import { HudButton } from '@/components/ui/HudButton';
import { HudCard } from '@/components/ui/HudCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TelemetryProgress } from '@/components/ui/TelemetryProgress';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { AssignWorkoutModal } from '@/components/workouts/AssignWorkoutModal';
import { CreateWorkoutModal } from '@/components/workouts/CreateWorkoutModal';
import { StudentCard } from '@/components/workouts/StudentCard';
import { WorkoutTemplateCard } from '@/components/workouts/WorkoutTemplateCard';
import { useSession } from '@/context/SessionContext';
import {
  ASSIGNED_FROM_TRAINER,
  EXERCISE_CATALOG,
  INITIAL_OWN_WORKOUTS,
  INITIAL_STUDENTS,
  INITIAL_TRAINER_TEMPLATES,
  type TrainerStudent,
  type WorkoutTemplate,
} from '@/data/mockExercises';
import { MODALITY_LABEL, type WorkoutModality } from '@/data/mockWorkouts';
import { APP_CONFIG } from '@/theme/tokens';
import { useThemeColors } from '@/theme/useThemeColors';

type RoleView = 'athlete' | 'trainer';
type AthleteTab = 'own' | 'trainer' | 'catalog';
type TrainerTab = 'students' | 'templates' | 'own';

const CATALOG_FILTERS: { id: 'todos' | WorkoutModality; label: string }[] = [
  { id: 'todos', label: 'TODOS' },
  { id: 'academia', label: 'ACADEMIA' },
  { id: 'crossfit', label: 'CROSSFIT' },
  { id: 'hyrox', label: 'HYROX' },
  { id: 'funcional', label: 'FUNCIONAL' },
];

export default function WorkoutsScreen() {
  const { colors } = useThemeColors();
  const { user, canAccessTrainerPanel, isTrainerPending } = useSession();
  const [selectedView, setSelectedView] = useState<RoleView>('trainer');
  const [athleteTab, setAthleteTab] = useState<AthleteTab>('own');
  const [trainerTab, setTrainerTab] = useState<TrainerTab>('students');

  // Effective view strictly enforces role + CREF approval permission
  const roleView: RoleView = canAccessTrainerPanel ? selectedView : 'athlete';

  // Local interactive state
  const [ownWorkouts, setOwnWorkouts] = useState<WorkoutTemplate[]>(INITIAL_OWN_WORKOUTS);
  const [trainerTemplates, setTrainerTemplates] = useState<WorkoutTemplate[]>(
    INITIAL_TRAINER_TEMPLATES,
  );
  const [students, setStudents] = useState<TrainerStudent[]>(INITIAL_STUDENTS);

  // Catalog search & filter
  const [searchQuery, setSearchQuery] = useState('');
  const [catalogFilter, setCatalogFilter] = useState<'todos' | WorkoutModality>('todos');

  // Modals & transient notices
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [assignModalState, setAssignModalState] = useState<{
    open: boolean;
    studentId?: string;
    templateId?: string;
  }>({ open: false });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [inviteCopied, setInviteCopied] = useState(false);

  const filteredExercises = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EXERCISE_CATALOG.filter((ex) => {
      const matchesMod = catalogFilter === 'todos' || ex.modality === catalogFilter;
      const matchesText =
        !q ||
        ex.name.toLowerCase().includes(q) ||
        ex.group.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q);
      return matchesMod && matchesText;
    });
  }, [catalogFilter, searchQuery]);

  const handleCreateWorkout = (created: WorkoutTemplate) => {
    if (roleView === 'trainer' && trainerTab === 'templates') {
      setTrainerTemplates((prev) => [created, ...prev]);
      setToastMessage(`Modelo "${created.title}" adicionado à sua biblioteca.`);
    } else {
      setOwnWorkouts((prev) => [created, ...prev]);
      setToastMessage(`Treino "${created.title}" criado com sucesso.`);
    }
  };

  const handleAssignWorkout = (
    studentId: string,
    templateTitle: string,
    dayLabel: string,
  ) => {
    const student = students.find((s) => s.id === studentId);
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId ? { ...s, nextWorkout: `${templateTitle} (${dayLabel})` } : s,
      ),
    );
    setToastMessage(
      `Treino "${templateTitle}" enviado para ${student?.name ?? 'aluno'} (${dayLabel}).`,
    );
  };

  const isTrainerTemplatesMode = roleView === 'trainer' && trainerTab === 'templates';

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-canvas">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28 }}
      >
        <View className="px-5 pt-3 gap-4 max-w-[560px] w-full self-center">
          {/* Masthead */}
          <SectionHeader
            overline={
              roleView === 'trainer'
                ? `Personal Verificado · CREF ${user.crefNumber ?? ''}`
                : 'Atleta · Biblioteca'
            }
            rightSlot={<ThemeToggle compact />}
            title="Treinos"
            subtitle={
              roleView === 'athlete'
                ? 'Seus treinos, fichas do Personal e catálogo.'
                : 'Alunos, modelos de treino e suas sessões.'
            }
            showLogo
            logoCode="N05"
          />

          {/* Role Mode Switcher — visible ONLY for verified Personal Trainers */}
          {canAccessTrainerPanel && (
            <View className="flex-row p-1 bg-recessed border border-hairline rounded-xs gap-1">
              <Pressable
                onPress={() => {
                  setSelectedView('athlete');
                  setToastMessage(null);
                }}
                accessibilityRole="button"
                className={`flex-1 py-2 rounded-[2px] flex-row items-center justify-center gap-1.5 ${
                  roleView === 'athlete' ? 'bg-signal' : 'bg-transparent'
                }`}
              >
                <Dumbbell
                  size={13}
                  color={roleView === 'athlete' ? colors.inkOnFill : colors.inkMuted}
                />
                <Text
                  className={`font-mono-bold text-[10px] tracking-[1.2px] uppercase ${
                    roleView === 'athlete' ? 'text-ink-on-fill' : 'text-ink-muted'
                  }`}
                >
                  MODO ATLETA
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setSelectedView('trainer');
                  setToastMessage(null);
                }}
                accessibilityRole="button"
                className={`flex-1 py-2 rounded-[2px] flex-row items-center justify-center gap-1.5 ${
                  roleView === 'trainer' ? 'bg-sage-fill' : 'bg-transparent'
                }`}
              >
                <ShieldCheck
                  size={13}
                  color={roleView === 'trainer' ? colors.inkOnFill : colors.inkMuted}
                />
                <Text
                  className={`font-mono-bold text-[10px] tracking-[1.2px] uppercase ${
                    roleView === 'trainer' ? 'text-ink-on-fill' : 'text-ink-muted'
                  }`}
                >
                  PAINEL PERSONAL
                </Text>
              </Pressable>
            </View>
          )}

          {/* Pending CREF Verification Banner (Trainer awaiting document approval) */}
          {isTrainerPending && (
            <View className="bg-signal-soft border border-signal/60 rounded-xs p-3.5 flex-row items-start gap-2.5">
              <Clock size={16} color={colors.signal} />
              <View className="flex-1 gap-0.5">
                <Text className="font-mono-bold text-[10px] tracking-[1.2px] text-signal-text uppercase">
                  VALIDAÇÃO PERSONAL EM ANÁLISE · CREF {user.crefNumber ?? 'PENDENTE'}
                </Text>
                <Text className="font-sans text-[12px] leading-[17px] text-ink-secondary">
                  Recebemos seu documento ({user.documentName ?? 'comprovante'}). O Painel
                  Personal será liberado assim que aprovado — enquanto isso, treine normalmente.
                </Text>
              </View>
            </View>
          )}

          {/* Live Feedback Toast */}
          {toastMessage && (
            <Pressable
              onPress={() => setToastMessage(null)}
              className="bg-sage-fill border border-sage-fill-bright rounded-xs px-3.5 py-2.5 flex-row items-center gap-2"
            >
              <CheckCircle2 size={15} color={colors.inkOnFill} />
              <Text className="font-mono text-[11px] text-ink-on-fill flex-1">
                {toastMessage}
              </Text>
            </Pressable>
          )}

          {roleView === 'athlete' ? (
            <>
              {/* Athlete Free Quota Strip + Quick Create */}
              <View className="bg-surface border border-hairline rounded-xs p-3.5 gap-3">
                <TelemetryProgress
                  total={APP_CONFIG.freeLimits.athleteWorkouts}
                  completed={ownWorkouts.length}
                  leftLabel="PLANO FREE // TREINOS PRÓPRIOS"
                  rightLabel={`${ownWorkouts.length} / ${APP_CONFIG.freeLimits.athleteWorkouts}`}
                />
                <HudButton
                  label={
                    ownWorkouts.length >= APP_CONFIG.freeLimits.athleteWorkouts
                      ? 'LIMITE FREE ATINGIDO (VER PRO)'
                      : 'CRIAR NOVO TREINO'
                  }
                  rightCode={`${ownWorkouts.length}/${APP_CONFIG.freeLimits.athleteWorkouts}`}
                  variant={
                    ownWorkouts.length >= APP_CONFIG.freeLimits.athleteWorkouts
                      ? 'secondary'
                      : 'primary'
                  }
                  icon={<Plus size={15} color={ownWorkouts.length >= APP_CONFIG.freeLimits.athleteWorkouts ? colors.signal : colors.inkOnFill} />}
                  onPress={() => setCreateModalOpen(true)}
                />
              </View>

              {/* Athlete 3 Phase-Bar Sub-Tabs */}
              <View className="flex-row gap-2">
                <Pressable onPress={() => setAthleteTab('own')} className="flex-1">
                  <Text
                    className={`font-mono-bold text-[10px] uppercase tracking-[1px] mb-1.5 ${
                      athleteTab === 'own' ? 'text-signal-text' : 'text-ink-muted'
                    }`}
                  >
                    MEUS ({ownWorkouts.length})
                  </Text>
                  <View
                    className={`h-1 w-full ${
                      athleteTab === 'own' ? 'bg-signal' : 'bg-hairline'
                    }`}
                  />
                </Pressable>

                <Pressable onPress={() => setAthleteTab('trainer')} className="flex-1">
                  <Text
                    className={`font-mono-bold text-[10px] uppercase tracking-[1px] mb-1.5 ${
                      athleteTab === 'trainer' ? 'text-sage' : 'text-ink-muted'
                    }`}
                  >
                    PERSONAL ({ASSIGNED_FROM_TRAINER.length})
                  </Text>
                  <View
                    className={`h-1 w-full ${
                      athleteTab === 'trainer' ? 'bg-sage-fill' : 'bg-hairline'
                    }`}
                  />
                </Pressable>

                <Pressable onPress={() => setAthleteTab('catalog')} className="flex-1">
                  <Text
                    className={`font-mono-bold text-[10px] uppercase tracking-[1px] mb-1.5 ${
                      athleteTab === 'catalog' ? 'text-sage' : 'text-ink-muted'
                    }`}
                  >
                    CATÁLOGO ({EXERCISE_CATALOG.length})
                  </Text>
                  <View
                    className={`h-1 w-full ${
                      athleteTab === 'catalog' ? 'bg-sage-fill' : 'bg-hairline'
                    }`}
                  />
                </Pressable>
              </View>

              {/* Athlete Tab Body */}
              {athleteTab === 'own' && (
                <View className="gap-3">
                  {ownWorkouts.map((workout) => (
                    <WorkoutTemplateCard
                      key={workout.id}
                      workout={workout}
                      actionMode="start"
                      onAction={() => router.push('/(tabs)/start')}
                    />
                  ))}
                </View>
              )}

              {athleteTab === 'trainer' && (
                <View className="gap-3">
                  <View className="bg-sage-fill border border-sage-fill-bright rounded-xs px-3.5 py-2.5 flex-row items-center justify-between gap-2">
                    <View className="flex-row items-center gap-2 flex-1">
                      <UserCheck size={15} color={colors.inkOnFill} />
                      <Text className="font-mono-medium text-[10px] text-ink-on-fill flex-1 uppercase">
                        COACH RAFAEL VINCULADO · NÃO DESCONTA DO LIMITE FREE
                      </Text>
                    </View>
                  </View>

                  {ASSIGNED_FROM_TRAINER.map((workout) => (
                    <WorkoutTemplateCard
                      key={workout.id}
                      workout={workout}
                      actionMode="start"
                      onAction={() => router.push('/(tabs)/start')}
                    />
                  ))}
                </View>
              )}

              {athleteTab === 'catalog' && (
                <View className="gap-3">
                  {/* Search input */}
                  <View className="flex-row items-center bg-recessed border border-hairline rounded-xs px-3 min-h-[44px] gap-2">
                    <Search size={15} color={colors.inkMuted} />
                    <TextInput
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                      placeholder="Procurar exercício, grupo ou equipamento..."
                      placeholderTextColor={colors.inkSubtle}
                      className="flex-1 py-2.5 font-sans text-[14px] text-ink"
                    />
                  </View>

                  {/* Modality chips */}
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 6 }}
                  >
                    {CATALOG_FILTERS.map((item) => {
                      const active = catalogFilter === item.id;
                      return (
                        <Pressable
                          key={item.id}
                          onPress={() => setCatalogFilter(item.id)}
                          className={`px-3 py-1.5 rounded-xs border ${
                            active
                              ? 'bg-sage-fill border-sage-fill-bright'
                              : 'bg-surface border-hairline'
                          }`}
                        >
                          <Text
                            className={`font-mono-bold text-[10px] uppercase ${
                              active ? 'text-ink-on-fill' : 'text-ink-secondary'
                            }`}
                          >
                            {item.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>

                  {/* Exercises list */}
                  <View className="gap-2">
                    {filteredExercises.map((ex) => (
                      <View
                        key={ex.id}
                        className="bg-surface border border-hairline rounded-xs p-3 flex-row items-center justify-between gap-2"
                      >
                        <View className="flex-1 gap-1">
                          <View className="flex-row items-center gap-2">
                            <HudBadge
                              label={MODALITY_LABEL[ex.modality]}
                              tone={ex.modality === 'academia' ? 'solid-sage' : 'signal'}
                            />
                            <Text className="font-mono text-[10px] text-ink-muted uppercase">
                              {ex.group} · {ex.equipment}
                            </Text>
                          </View>
                          <Text className="font-display-semi text-[15px] text-ink">
                            {ex.name}
                          </Text>
                        </View>
                        <Text className="font-mono text-[10px] text-ink-secondary">
                          {ex.defaultTarget}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </>
          ) : (
            <>
              {/* Personal Trainer Twin Compact KPI Cards (Solid Sage + Solid Orange) */}
              <View className="flex-row gap-3">
                <HudCard
                  variant="sage"
                  showStripes
                  code="ALUNOS"
                  className="flex-1"
                  bodyClassName="py-3"
                >
                  <Text className="font-mono text-[10px] uppercase tracking-[1px] text-ink-on-fill/75">
                    Ativos (Free)
                  </Text>
                  <Text className="font-display text-[28px] leading-[32px] text-ink-on-fill tracking-tighter my-0.5">
                    0{students.length}/0{APP_CONFIG.freeLimits.trainerStudents}
                  </Text>
                  <Text className="font-sans-medium text-[11px] text-ink-on-fill">
                    85% frequência média
                  </Text>
                </HudCard>

                <HudCard
                  variant="orange"
                  showStripes
                  code="MODELOS"
                  className="flex-1"
                  bodyClassName="py-3"
                >
                  <Text className="font-mono text-[10px] uppercase tracking-[1px] text-ink-on-fill/75">
                    Biblioteca (Free)
                  </Text>
                  <Text className="font-display text-[28px] leading-[32px] text-ink-on-fill tracking-tighter my-0.5">
                    0{trainerTemplates.length}/0{APP_CONFIG.freeLimits.trainerTemplates}
                  </Text>
                  <Text className="font-sans-medium text-[11px] text-ink-on-fill">
                    Academia + Hyrox/CF
                  </Text>
                </HudCard>
              </View>

              {/* Personal 3 Phase-Bar Sub-Tabs */}
              <View className="flex-row gap-2">
                <Pressable onPress={() => setTrainerTab('students')} className="flex-1">
                  <Text
                    className={`font-mono-bold text-[10px] uppercase tracking-[1px] mb-1.5 ${
                      trainerTab === 'students' ? 'text-sage' : 'text-ink-muted'
                    }`}
                  >
                    ALUNOS ({students.length})
                  </Text>
                  <View
                    className={`h-1 w-full ${
                      trainerTab === 'students' ? 'bg-sage-fill' : 'bg-hairline'
                    }`}
                  />
                </Pressable>

                <Pressable onPress={() => setTrainerTab('templates')} className="flex-1">
                  <Text
                    className={`font-mono-bold text-[10px] uppercase tracking-[1px] mb-1.5 ${
                      trainerTab === 'templates' ? 'text-signal-text' : 'text-ink-muted'
                    }`}
                  >
                    MODELOS ({trainerTemplates.length})
                  </Text>
                  <View
                    className={`h-1 w-full ${
                      trainerTab === 'templates' ? 'bg-signal' : 'bg-hairline'
                    }`}
                  />
                </Pressable>

                <Pressable onPress={() => setTrainerTab('own')} className="flex-1">
                  <Text
                    className={`font-mono-bold text-[10px] uppercase tracking-[1px] mb-1.5 ${
                      trainerTab === 'own' ? 'text-sage' : 'text-ink-muted'
                    }`}
                  >
                    MEU TREINO ({ownWorkouts.length})
                  </Text>
                  <View
                    className={`h-1 w-full ${
                      trainerTab === 'own' ? 'bg-sage-fill' : 'bg-hairline'
                    }`}
                  />
                </Pressable>
              </View>

              {/* Personal Tab Body */}
              {trainerTab === 'students' && (
                <View className="gap-3">
                  {/* Invite Student Code Strip */}
                  <View className="bg-sage-surface border border-sage/60 rounded-xs p-3.5 flex-row items-center justify-between gap-3">
                    <View className="flex-1">
                      <Text className="font-mono-bold text-[9px] tracking-[1.4px] text-sage uppercase">
                        CONVIDAR NOVO ALUNO
                      </Text>
                      <Text className="font-mono-bold text-[15px] text-ink mt-0.5">
                        ORION-RAF-42
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => {
                        setInviteCopied(true);
                        setToastMessage('Código ORION-RAF-42 copiado para enviar ao aluno.');
                      }}
                      className="flex-row items-center gap-1.5 px-3 py-2 bg-sage-fill rounded-xs active:opacity-80"
                    >
                      <Copy size={13} color={colors.inkOnFill} />
                      <Text className="font-mono-bold text-[10px] text-ink-on-fill uppercase">
                        {inviteCopied ? 'COPIADO' : 'COPIAR'}
                      </Text>
                    </Pressable>
                  </View>

                  {students.map((student) => (
                    <StudentCard
                      key={student.id}
                      student={student}
                      onAssignPress={(stu) =>
                        setAssignModalState({ open: true, studentId: stu.id })
                      }
                    />
                  ))}
                </View>
              )}

              {trainerTab === 'templates' && (
                <View className="gap-3">
                  <HudButton
                    label="NOVO MODELO DE TREINO"
                    rightCode={`${trainerTemplates.length}/${APP_CONFIG.freeLimits.trainerTemplates}`}
                    variant="primary"
                    icon={<Plus size={15} color={colors.inkOnFill} />}
                    onPress={() => setCreateModalOpen(true)}
                  />
                  {trainerTemplates.map((tpl) => (
                    <WorkoutTemplateCard
                      key={tpl.id}
                      workout={tpl}
                      actionMode="assign"
                      onAction={(item) =>
                        setAssignModalState({ open: true, templateId: item.id })
                      }
                    />
                  ))}
                </View>
              )}

              {trainerTab === 'own' && (
                <View className="gap-3">
                  <HudButton
                    label="CRIAR TREINO PESSOAL"
                    rightCode={`${ownWorkouts.length}/${APP_CONFIG.freeLimits.athleteWorkouts}`}
                    variant="sage"
                    icon={<Plus size={15} color={colors.inkOnFill} />}
                    onPress={() => setCreateModalOpen(true)}
                  />
                  {ownWorkouts.map((workout) => (
                    <WorkoutTemplateCard
                      key={workout.id}
                      workout={workout}
                      actionMode="start"
                      onAction={() => router.push('/(tabs)/start')}
                    />
                  ))}
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>

      {/* Modals */}
      <CreateWorkoutModal
        visible={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        currentCount={isTrainerTemplatesMode ? trainerTemplates.length : ownWorkouts.length}
        maxFreeCount={
          isTrainerTemplatesMode
            ? APP_CONFIG.freeLimits.trainerTemplates
            : APP_CONFIG.freeLimits.athleteWorkouts
        }
        mode={isTrainerTemplatesMode ? 'trainer' : 'athlete'}
        onCreate={handleCreateWorkout}
      />

      <AssignWorkoutModal
        visible={assignModalState.open}
        onClose={() => setAssignModalState({ open: false })}
        students={students}
        templates={trainerTemplates}
        preselectedStudentId={assignModalState.studentId}
        preselectedTemplateId={assignModalState.templateId}
        onAssign={handleAssignWorkout}
      />
    </SafeAreaView>
  );
}
