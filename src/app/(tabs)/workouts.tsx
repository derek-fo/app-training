import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import {
  Archive,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Dumbbell,
  GripVertical,
  Plus,
} from 'lucide-react-native';
import {
  Badge,
  Button,
  Card,
  DialogModal,
  EmptyState,
  ErrorState,
  FadeSlideIn,
  FramedCard,
  Screen,
  SectionTitle,
} from '@/components/ui';
import { DraggableOrderList } from '@/components/workouts/DraggableOrderList';
import { exerciseRepository, routineRepository } from '@/db/repositories';
import { MUSCLE_GROUP_LABEL } from '@/features/exercises/labels';
import type { RoutineSummary } from '@/features/workouts/types';
import { useWorkoutDraftPrompt } from '@/features/workouts/useWorkoutDraftPrompt';
import { useNavigationLock } from '@/hooks/useNavigationLock';
import { COLORS } from '@/theme/tokens';

export default function WorkoutsScreen() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [routines, setRoutines] = useState<RoutineSummary[]>([]);
  const [archivedRoutinesCount, setArchivedRoutinesCount] = useState(0);
  const [activeExercisesCount, setActiveExercisesCount] = useState(0);
  const [customExercisesCount, setCustomExercisesCount] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const savingOrderRef = useRef(false);
  const pendingOrderRef = useRef<RoutineSummary[] | null>(null);

  const { runNavigation } = useNavigationLock();

  const {
    prompt,
    promptError,
    readError,
    busy: draftBusy,
    openNewWorkout,
    handleContinue,
    handleDiscardAndStartFresh,
    handleDismiss,
    handleRetryReadError,
    handleDismissReadError,
  } = useWorkoutDraftPrompt();

  const loadData = useCallback(async () => {
    try {
      const [exercises, activeSummaries, archivedRoutines] = await Promise.all([
        exerciseRepository.list(),
        routineRepository.listSummaries(),
        routineRepository.list({ onlyArchived: true }),
      ]);

      setActiveExercisesCount(exercises.length);
      setCustomExercisesCount(exercises.filter((item) => item.isCustom).length);
      setRoutines(activeSummaries);
      setArchivedRoutinesCount(archivedRoutines.length);
      setLoadError(null);
    } catch {
      setLoadError('Não foi possível carregar exercícios e treinos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const handleReorderCommit = useCallback(
    async (ordered: RoutineSummary[]) => {
      pendingOrderRef.current = ordered;
      if (savingOrderRef.current) return;
      savingOrderRef.current = true;
      setActionError(null);
      try {
        while (pendingOrderRef.current) {
          const nextToSave = pendingOrderRef.current;
          pendingOrderRef.current = null;
          await routineRepository.reorder(
            nextToSave.map((item) => item.routine.id),
          );
        }
      } catch {
        pendingOrderRef.current = null;
        setActionError(
          'Não foi possível salvar a nova ordem dos treinos. Tente novamente.',
        );
        await loadData();
      } finally {
        savingOrderRef.current = false;
      }
    },
    [loadData],
  );

  return (
    <Screen edges={['top']}>
      <ScrollView
        scrollEnabled={!isDragging}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 28 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-4 gap-4 max-w-[560px] w-full self-center">
          <FadeSlideIn delay={0}>
            <SectionTitle
              overline="SEQUÊNCIA E EXERCÍCIOS"
              title="Treinos"
              rightSlot={
                <Pressable
                  onPress={() =>
                    runNavigation(() => router.push('/workouts/archived'))
                  }
                  accessibilityRole="button"
                  className="min-h-[44px] px-3 bg-surface-elevated border border-border flex-row items-center gap-1.5 active:opacity-75"
                >
                  <Archive size={15} color={COLORS.textSecondary} />
                  <Text className="font-display-semi text-[11px] tracking-[0.9px] text-text-secondary uppercase">
                    ARQUIVADOS
                    {archivedRoutinesCount > 0
                      ? ` (${archivedRoutinesCount})`
                      : ''}
                  </Text>
                </Pressable>
              }
            />
          </FadeSlideIn>

          {loading ? (
            <View className="py-12 items-center justify-center">
              <ActivityIndicator size="large" color={COLORS.amber} />
            </View>
          ) : loadError ? (
            <ErrorState
              message={loadError}
              onRetry={() => {
                setLoading(true);
                setLoadError(null);
                loadData();
              }}
            />
          ) : (
            <>
              {actionError && (
                <View className="bg-surface-elevated border border-error px-3 py-2.5">
                  <Text className="font-sans text-[13px] text-error">
                    {actionError}
                  </Text>
                </View>
              )}

              {/* Routines Section (RN-24, RN-25, RN-26, E4-01, E4-08, E4-09) */}
              <FadeSlideIn delay={40}>
                {routines.length === 0 ? (
                  <EmptyState
                    cardTitle="SUA SEQUÊNCIA"
                    icon={<Dumbbell size={20} color={COLORS.amber} />}
                    title="Crie seu primeiro treino"
                    description="Você ainda não tem treinos cadastrados. Monte suas fichas do zero na ordem que preferir."
                    actionLabel="CRIAR PRIMEIRO TREINO"
                    onAction={() => {
                      openNewWorkout().catch(() => {});
                    }}
                  />
                ) : (
                  <View className="gap-3">
                    <View className="flex-row flex-wrap items-center justify-between gap-2">
                      <View className="gap-0.5">
                        <Text className="font-display text-[15px] tracking-[1.2px] text-amber uppercase">
                          SEQUÊNCIA DE TREINOS ({routines.length})
                        </Text>
                        {routines.length > 1 && (
                          <Text className="font-sans text-[12px] text-text-secondary">
                            Arraste pela alça ou use as setas para reordenar.
                          </Text>
                        )}
                      </View>
                    </View>

                    <Button
                      label="NOVO TREINO"
                      variant="primary"
                      disabled={draftBusy}
                      icon={
                        <Plus
                          size={17}
                          color={COLORS.textOnAmber}
                          strokeWidth={2.4}
                        />
                      }
                      onPress={() => {
                        openNewWorkout().catch(() => {});
                      }}
                    />

                    <DraggableOrderList
                      items={routines}
                      keyExtractor={(item) => item.routine.id}
                      onReorderChange={setRoutines}
                      onReorderCommit={(next) => {
                        handleReorderCommit(next).catch(() => {});
                      }}
                      onDraggingChange={setIsDragging}
                      gap={12}
                      renderItem={(summary, controls) => {
                        const code = String(controls.index + 1).padStart(2, '0');
                        const webHandleProps =
                          Platform.OS === 'web' &&
                          controls.dragHandleProps.onWebPointerDown
                            ? ({
                                onPointerDown:
                                  controls.dragHandleProps.onWebPointerDown,
                                style: { cursor: 'grab', touchAction: 'none' },
                              } as Record<string, unknown>)
                            : {};

                        return (
                          <Card
                            active={controls.isDragging}
                            bodyClassName="p-3.5"
                          >
                            <View className="gap-3">
                              {/* Clickable body -> Routine Detail */}
                              <Pressable
                                onPress={() =>
                                  runNavigation(() =>
                                    router.push({
                                      pathname: '/workouts/[id]',
                                      params: { id: summary.routine.id },
                                    }),
                                  )
                                }
                                accessibilityRole="button"
                                className="flex-row items-center gap-3 active:opacity-80"
                              >
                                <View className="px-2 py-1 bg-amber self-start shrink-0">
                                  <Text className="font-mono-bold text-[12px] text-text-on-amber">
                                    {code}
                                  </Text>
                                </View>

                                <View className="flex-1 min-w-0 gap-1.5">
                                  <Text
                                    numberOfLines={2}
                                    className="font-display text-[18px] leading-[22px] text-text"
                                  >
                                    {summary.routine.name}
                                  </Text>

                                  <Text className="font-mono text-[11px] text-text-secondary">
                                    {summary.exerciseCount}{' '}
                                    {summary.exerciseCount === 1
                                      ? 'exercício'
                                      : 'exercícios'}{' '}
                                    · {summary.workingSetsCount}{' '}
                                    {summary.workingSetsCount === 1
                                      ? 'série válida'
                                      : 'séries válidas'}
                                  </Text>

                                  {summary.muscleGroups.length > 0 && (
                                    <View className="flex-row flex-wrap gap-1.5 pt-0.5">
                                      {summary.muscleGroups.map((group) => (
                                        <Badge
                                          key={group}
                                          label={MUSCLE_GROUP_LABEL[group]}
                                          variant="neutral"
                                        />
                                      ))}
                                    </View>
                                  )}
                                </View>

                                <ChevronRight size={19} color={COLORS.amber} />
                              </Pressable>

                              {/* Reorder controls (drag handle + non-gesture Up/Down) */}
                              {controls.total > 1 && (
                                <View className="pt-2.5 border-t border-border flex-row items-center justify-between gap-2">
                                  <View
                                    {...controls.dragHandleProps.panHandlers}
                                    {...webHandleProps}
                                    accessibilityRole="adjustable"
                                    accessibilityLabel={`Arrastar ${summary.routine.name} para reordenar`}
                                    className="min-h-[40px] px-2.5 bg-surface-elevated border border-border flex-row items-center gap-1.5"
                                  >
                                    <GripVertical size={15} color={COLORS.amber} />
                                    <Text className="font-mono-bold text-[10px] tracking-[0.8px] text-text-secondary uppercase">
                                      ARRASTAR
                                    </Text>
                                  </View>

                                  <View className="flex-row items-center gap-1.5">
                                    <Pressable
                                      onPress={controls.moveUp}
                                      disabled={!controls.canMoveUp}
                                      accessibilityRole="button"
                                      accessibilityLabel={`Subir ${summary.routine.name}`}
                                      className={`min-w-[44px] min-h-[40px] items-center justify-center bg-surface-elevated border border-border ${
                                        controls.canMoveUp
                                          ? 'active:opacity-75'
                                          : 'opacity-35'
                                      }`}
                                    >
                                      <ChevronUp size={17} color={COLORS.text} />
                                    </Pressable>

                                    <Pressable
                                      onPress={controls.moveDown}
                                      disabled={!controls.canMoveDown}
                                      accessibilityRole="button"
                                      accessibilityLabel={`Descer ${summary.routine.name}`}
                                      className={`min-w-[44px] min-h-[40px] items-center justify-center bg-surface-elevated border border-border ${
                                        controls.canMoveDown
                                          ? 'active:opacity-75'
                                          : 'opacity-35'
                                      }`}
                                    >
                                      <ChevronDown size={17} color={COLORS.text} />
                                    </Pressable>
                                  </View>
                                </View>
                              )}
                            </View>
                          </Card>
                        );
                      }}
                    />
                  </View>
                )}
              </FadeSlideIn>

              {/* Exercises Catalog Highlight Block (Etapa 3) */}
              <FadeSlideIn delay={90}>
                <Pressable
                  onPress={() =>
                    runNavigation(() => router.push('/exercises'))
                  }
                  accessibilityRole="button"
                  className="active:opacity-90"
                >
                  <FramedCard
                    variant="amber"
                    title="EXERCÍCIOS"
                    rightLabel="CATÁLOGO"
                    showChevrons
                  >
                    <View className="gap-3.5">
                      <View className="flex-row items-end justify-between gap-3">
                        <View className="flex-1 min-w-0">
                          <Text
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            className="font-display text-[36px] leading-[40px] text-text-on-amber"
                          >
                            {activeExercisesCount}
                          </Text>
                          <Text className="font-sans-medium text-[13px] leading-[18px] text-text-on-amber/85 mt-1">
                            {activeExercisesCount === 1
                              ? 'exercício disponível'
                              : 'exercícios disponíveis'}
                            {customExercisesCount > 0
                              ? ` (${customExercisesCount} próprio${customExercisesCount > 1 ? 's' : ''})`
                              : ''}
                          </Text>
                        </View>

                        <View className="w-12 h-12 bg-bg items-center justify-center border border-text-on-amber/30 shrink-0">
                          <ArrowRight
                            size={20}
                            color={COLORS.amber}
                            strokeWidth={2.4}
                          />
                        </View>
                      </View>

                      <View className="pt-2.5 border-t border-text-on-amber/20 flex-row items-center justify-between">
                        <Text className="font-display-semi text-[11px] tracking-[1.1px] text-text-on-amber uppercase">
                          VER CATÁLOGO, FILTROS E EXERCÍCIOS PRÓPRIOS
                        </Text>
                      </View>
                    </View>
                  </FramedCard>
                </Pressable>
              </FadeSlideIn>
            </>
          )}
        </View>
      </ScrollView>

      {/* New Workout Draft Prompt (RN-69 / E4-28..E4-32 / E4-38 / B-16) */}
      <DialogModal
        visible={prompt?.mode === 'new'}
        cardTitle="RASCUNHO ENCONTRADO"
        title="Continuar treino?"
        message="Você tem um treino que não foi finalizado. Deseja continuar de onde parou ou começar do zero?"
        error={promptError}
        onDismiss={handleDismiss}
        actions={[
          {
            label: 'CONTINUAR',
            variant: 'primary',
            disabled: draftBusy,
            onPress: handleContinue,
          },
          {
            label: draftBusy ? 'DESCARTANDO...' : 'COMEÇAR DO ZERO',
            variant: 'danger',
            disabled: draftBusy,
            onPress: () => {
              handleDiscardAndStartFresh().catch(() => {});
            },
          },
        ]}
      />

      {/* Draft Read Error Modal (B-15) */}
      <DialogModal
        visible={readError?.mode === 'new'}
        cardTitle="ERRO AO LER RASCUNHO"
        title="Não foi possível abrir o rascunho"
        message={
          readError?.message ??
          'Não foi possível verificar se existe um rascunho salvo. Nenhum dado foi apagado.'
        }
        onDismiss={handleDismissReadError}
        actions={[
          {
            label: draftBusy ? 'TENTANDO...' : 'TENTAR NOVAMENTE',
            variant: 'primary',
            disabled: draftBusy,
            onPress: handleRetryReadError,
          },
          {
            label: 'FECHAR',
            variant: 'secondary',
            disabled: draftBusy,
            onPress: handleDismissReadError,
          },
        ]}
      />
    </Screen>
  );
}
