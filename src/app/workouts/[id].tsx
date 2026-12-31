import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import {
  Archive,
  ArrowLeft,
  Dumbbell,
  Edit3,
  RotateCcw,
  Timer,
  Trash2,
} from 'lucide-react-native';
import { ExerciseImage } from '@/components/exercises/ExerciseImage';
import {
  Badge,
  Button,
  DialogModal,
  ErrorState,
  FadeSlideIn,
  FramedCard,
  MetricGrid,
  Screen,
  SectionTitle,
} from '@/components/ui';
import { routineRepository } from '@/db/repositories';
import {
  ARM_SUBGROUP_LABEL,
  EXERCISE_TYPE_LABEL,
  MUSCLE_GROUP_LABEL,
} from '@/features/exercises/labels';
import type { RoutineDetail } from '@/features/workouts/types';
import { useWorkoutDraftPrompt } from '@/features/workouts/useWorkoutDraftPrompt';
import {
  formatDurationSecondsDisplay,
  formatRestSeconds,
  formatWeightKgDisplay,
} from '@/features/workouts/validation';
import { COLORS } from '@/theme/tokens';

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [detail, setDetail] = useState<RoutineDetail | null>(null);
  const [sequencePosition, setSequencePosition] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [archiveModalVisible, setArchiveModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  const busyRef = useRef(false);

  const {
    prompt: draftPrompt,
    promptError: draftPromptError,
    readError: draftReadError,
    busy: draftBusy,
    openEditWorkout,
    handleContinue,
    handleDiscardAndStartFresh,
    handleDismiss,
    handleRetryReadError,
    handleDismissReadError,
  } = useWorkoutDraftPrompt();

  const loadDetail = useCallback(async () => {
    if (!id) {
      setLoading(false);
      return;
    }
    try {
      const [found, activeRoutines] = await Promise.all([
        routineRepository.getDetail(id),
        routineRepository.list(),
      ]);
      setDetail(found);
      if (found && !found.routine.archived) {
        const idx = activeRoutines.findIndex((r) => r.id === found.routine.id);
        setSequencePosition(idx >= 0 ? idx + 1 : null);
      } else {
        setSequencePosition(null);
      }
      setLoadError(null);
    } catch {
      setLoadError('Não foi possível carregar os detalhes deste treino.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadDetail();
    }, [loadDetail]),
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/workouts');
    }
  };

  const handleConfirmArchive = async () => {
    if (!detail || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setActionError(null);
    try {
      await routineRepository.archive(detail.routine.id);
      setArchiveModalVisible(false);
      handleBack();
    } catch {
      busyRef.current = false;
      setBusy(false);
      setArchiveModalVisible(false);
      setActionError('Não foi possível arquivar o treino. Tente novamente.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!detail || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setActionError(null);
    try {
      await routineRepository.archiveOrDelete(detail.routine.id);
      setDeleteModalVisible(false);
      handleBack();
    } catch {
      busyRef.current = false;
      setBusy(false);
      setDeleteModalVisible(false);
      setActionError('Não foi possível excluir o treino. Tente novamente.');
    }
  };

  const handleRestore = async () => {
    if (!detail || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setActionError(null);
    try {
      await routineRepository.restore(detail.routine.id);
      await loadDetail();
    } catch {
      setActionError('Não foi possível restaurar o treino. Tente novamente.');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <Screen edges={['top', 'bottom']}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={COLORS.amber} />
        </View>
      </Screen>
    );
  }

  if (loadError) {
    return (
      <Screen edges={['top', 'bottom']}>
        <View className="px-4 pt-2 gap-4 max-w-[560px] w-full self-center">
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            className="min-h-[48px] flex-row items-center gap-2 self-start"
          >
            <ArrowLeft size={18} color={COLORS.text} />
            <Text className="font-display-semi text-[12px] tracking-[1.4px] text-text uppercase">
              VOLTAR
            </Text>
          </Pressable>
          <ErrorState
            message={loadError}
            onRetry={() => {
              setLoading(true);
              setLoadError(null);
              loadDetail();
            }}
          />
        </View>
      </Screen>
    );
  }

  if (!detail) {
    return (
      <Screen edges={['top', 'bottom']}>
        <View className="px-4 pt-4 gap-4 max-w-[560px] w-full self-center">
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            className="min-h-[48px] flex-row items-center gap-2 self-start"
          >
            <ArrowLeft size={18} color={COLORS.text} />
            <Text className="font-display-semi text-[12px] tracking-[1.4px] text-text uppercase">
              VOLTAR
            </Text>
          </Pressable>
          <Text className="font-sans text-[15px] text-text-secondary">
            Treino não encontrado.
          </Text>
        </View>
      </Screen>
    );
  }

  const totalWorkingSets = detail.exercises.reduce(
    (acc, item) =>
      acc + item.sets.filter((s) => s.setKind === 'working').length,
    0,
  );
  const totalWarmupSets = detail.exercises.reduce(
    (acc, item) =>
      acc + item.sets.filter((s) => s.setKind === 'warmup').length,
    0,
  );

  // Track occurrences for repeated exercises (RN-64 / E4-18)
  const occurrenceTotals = new Map<string, number>();
  for (const item of detail.exercises) {
    occurrenceTotals.set(
      item.exerciseId,
      (occurrenceTotals.get(item.exerciseId) ?? 0) + 1,
    );
  }
  const occurrenceSeen = new Map<string, number>();

  return (
    <Screen edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-2 gap-4 max-w-[560px] w-full self-center">
          {/* Top Bar */}
          <View className="flex-row flex-wrap items-center justify-between gap-2 pb-2 border-b border-border">
            <Pressable
              onPress={handleBack}
              accessibilityRole="button"
              className="min-h-[48px] flex-row items-center gap-2 pr-4 active:opacity-70"
            >
              <ArrowLeft size={18} color={COLORS.text} />
              <Text className="font-display-semi text-[12px] tracking-[1.4px] text-text uppercase">
                VOLTAR
              </Text>
            </Pressable>

            <Badge
              label={
                detail.routine.archived
                  ? 'Arquivado'
                  : sequencePosition !== null
                    ? `Posição #${String(sequencePosition).padStart(2, '0')}`
                    : 'Ativo'
              }
              variant={detail.routine.archived ? 'error' : 'amber'}
            />
          </View>

          <FadeSlideIn delay={0}>
            <SectionTitle
              overline="DETALHE DO TREINO"
              title={detail.routine.name}
            />
          </FadeSlideIn>

          <FadeSlideIn delay={40}>
            <MetricGrid
              items={[
                {
                  label: 'EXERCÍCIOS',
                  value: String(detail.exercises.length),
                },
                {
                  label: 'SÉRIES VÁLIDAS',
                  value: String(totalWorkingSets),
                  accent: true,
                },
                {
                  label: 'AQUECIMENTO',
                  value: String(totalWarmupSets),
                },
              ]}
            />
          </FadeSlideIn>

          {/* Exercise cards */}
          <View className="gap-3">
            {detail.exercises.map((item, idx) => {
              const ex = item.exercise;
              const occ = (occurrenceSeen.get(item.exerciseId) ?? 0) + 1;
              occurrenceSeen.set(item.exerciseId, occ);
              const totalOcc = occurrenceTotals.get(item.exerciseId) ?? 1;

              const groupLabel =
                ex.muscleGroup === 'braco' && ex.muscleSubgroup
                  ? `${MUSCLE_GROUP_LABEL.braco} · ${ARM_SUBGROUP_LABEL[ex.muscleSubgroup]}`
                  : MUSCLE_GROUP_LABEL[ex.muscleGroup];

              let workingIdx = 0;

              return (
                <FramedCard
                  key={item.id}
                  title={`EXERCÍCIO #${String(idx + 1).padStart(2, '0')}`}
                  rightLabel={
                    totalOcc > 1
                      ? `${occ}ª DE ${totalOcc}`
                      : EXERCISE_TYPE_LABEL[ex.exerciseType]
                  }
                  bodyClassName="p-3.5"
                >
                  <View className="gap-3">
                    <View className="flex-row items-start gap-3">
                      <ExerciseImage
                        relativePath={ex.imageUri}
                        muscleGroup={ex.muscleGroup}
                        size={54}
                      />
                      <View className="flex-1 min-w-0 gap-1.5">
                        <Text className="font-sans-semi text-[15px] leading-[20px] text-text">
                          {ex.name}
                        </Text>

                        <View className="flex-row flex-wrap items-center gap-1.5">
                          <Badge label={groupLabel} variant="neutral" />
                          {totalOcc > 1 && (
                            <Badge label={`${occ}ª aparição`} variant="amber" />
                          )}
                          {ex.archived && (
                            <Badge label="Oculto" variant="error" />
                          )}
                        </View>

                        <View className="flex-row items-start gap-1.5 pt-0.5">
                          <View className="pt-0.5 shrink-0">
                            <Timer size={13} color={COLORS.amber} />
                          </View>
                          <Text className="font-mono text-[11px] text-text-secondary flex-1 min-w-0">
                            Descanso: {formatRestSeconds(item.restSeconds)} (
                            {item.restSeconds}s)
                          </Text>
                        </View>
                      </View>
                    </View>

                    {ex.weightPerDumbbell && (
                      <View className="bg-surface-elevated border border-amber px-3 py-2 flex-row items-center gap-2">
                        <Dumbbell size={14} color={COLORS.amber} />
                        <Text className="font-sans text-[12px] text-amber-light flex-1">
                          Peso por halter (kg de cada halter).
                        </Text>
                      </View>
                    )}

                    {/* Sets table */}
                    <View className="border-t border-border pt-2.5 gap-1.5">
                      {item.sets.map((s) => {
                        const isWarmup = s.setKind === 'warmup';
                        if (!isWarmup) workingIdx += 1;
                        const label = isWarmup ? 'AQ' : `S${workingIdx}`;

                        let valueSummary = '';
                        if (ex.exerciseType === 'tempo') {
                          valueSummary = formatDurationSecondsDisplay(
                            s.durationSeconds,
                          );
                        } else if (ex.exerciseType === 'peso_corporal') {
                          const repsPart =
                            s.reps !== null ? `${s.reps} reps` : '— reps';
                          const extraPart =
                            s.weightKg !== null
                              ? ` · +${formatWeightKgDisplay(s.weightKg)}`
                              : '';
                          valueSummary = `${repsPart}${extraPart}`;
                        } else {
                          const kgPart = formatWeightKgDisplay(s.weightKg);
                          const repsPart =
                            s.reps !== null ? `${s.reps} reps` : '— reps';
                          valueSummary = `${kgPart} × ${repsPart}`;
                        }

                        return (
                          <View
                            key={s.id}
                            className="flex-row flex-wrap items-center justify-between gap-x-2 gap-y-1 py-1.5 px-2.5 bg-surface-elevated border border-border/70"
                          >
                            <View className="flex-row items-center gap-2 shrink min-w-0">
                              <View
                                className={`px-1.5 py-0.5 shrink-0 ${
                                  isWarmup ? 'bg-graphite' : 'bg-amber'
                                }`}
                              >
                                <Text
                                  className={`font-mono-bold text-[10px] ${
                                    isWarmup
                                      ? 'text-text-secondary'
                                      : 'text-text-on-amber'
                                  }`}
                                >
                                  {label}
                                </Text>
                              </View>
                              <Text className="font-sans text-[12px] text-text-secondary shrink min-w-0">
                                {isWarmup ? 'Aquecimento' : 'Válida'}
                              </Text>
                            </View>

                            <Text className="font-mono-bold text-[13px] text-text shrink min-w-0">
                              {valueSummary}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                </FramedCard>
              );
            })}
          </View>

          {/* Actions (No "Iniciar" in Etapa 4) */}
          <View className="gap-3 pt-1">
            {actionError && (
              <View className="bg-surface-elevated border border-error px-3 py-2.5">
                <Text className="font-sans text-[13px] text-error">
                  {actionError}
                </Text>
              </View>
            )}

            {detail.routine.archived ? (
              <>
                <Button
                  label={busy ? 'RESTAURANDO...' : 'RESTAURAR TREINO'}
                  variant="primary"
                  disabled={busy}
                  icon={<RotateCcw size={16} color={COLORS.textOnAmber} />}
                  onPress={handleRestore}
                />

                {!detail.hasCompletedSession && (
                  <Button
                    label={busy ? 'EXCLUINDO...' : 'EXCLUIR TREINO'}
                    variant="danger"
                    disabled={busy}
                    icon={<Trash2 size={16} color={COLORS.error} />}
                    onPress={() => setDeleteModalVisible(true)}
                  />
                )}
              </>
            ) : (
              <>
                <Button
                  label="EDITAR TREINO"
                  variant="primary"
                  disabled={busy || draftBusy}
                  icon={<Edit3 size={16} color={COLORS.textOnAmber} />}
                  onPress={() => {
                    openEditWorkout(
                      detail.routine.id,
                      detail.routine.name,
                    ).catch(() => {});
                  }}
                />

                <Button
                  label={busy ? 'ARQUIVANDO...' : 'ARQUIVAR TREINO'}
                  variant="secondary"
                  disabled={busy}
                  icon={<Archive size={16} color={COLORS.text} />}
                  onPress={() => setArchiveModalVisible(true)}
                />

                {!detail.hasCompletedSession && (
                  <Button
                    label={busy ? 'EXCLUINDO...' : 'EXCLUIR TREINO'}
                    variant="danger"
                    disabled={busy}
                    icon={<Trash2 size={16} color={COLORS.error} />}
                    onPress={() => setDeleteModalVisible(true)}
                  />
                )}
              </>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Edit Draft Prompt Modal (RN-78 / E4-46..E4-51 / B-16) */}
      <DialogModal
        visible={draftPrompt?.mode === 'edit'}
        cardTitle="RASCUNHO DA EDIÇÃO"
        title="Continuar edição?"
        message={`Você tem alterações não salvas em "${detail.routine.name}". Deseja continuar de onde parou ou descartar o rascunho?`}
        error={draftPromptError}
        onDismiss={handleDismiss}
        actions={[
          {
            label: 'CONTINUAR',
            variant: 'primary',
            disabled: draftBusy,
            onPress: handleContinue,
          },
          {
            label: draftBusy ? 'DESCARTANDO...' : 'DESCARTAR',
            variant: 'danger',
            disabled: draftBusy,
            onPress: () => {
              handleDiscardAndStartFresh().catch(() => {});
            },
          },
        ]}
      />

      {/* Edit Draft Read Error Modal (B-15) */}
      <DialogModal
        visible={draftReadError?.mode === 'edit'}
        cardTitle="ERRO AO LER RASCUNHO"
        title="Não foi possível abrir a edição"
        message={
          draftReadError?.message ??
          'Não foi possível verificar o rascunho de edição deste treino. Nenhum dado foi apagado.'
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

      {/* Archive Confirmation Modal (RN-77 / E4-27) */}
      <DialogModal
        visible={archiveModalVisible}
        cardTitle="ARQUIVAR TREINO"
        title={`Arquivar "${detail.routine.name}"?`}
        message="O treino sairá da sua lista ativa, mas você poderá restaurá-lo a qualquer momento na tela de arquivados."
        onDismiss={() => setArchiveModalVisible(false)}
        actions={[
          {
            label: 'CANCELAR',
            variant: 'secondary',
            disabled: busy,
            onPress: () => setArchiveModalVisible(false),
          },
          {
            label: busy ? 'ARQUIVANDO...' : 'ARQUIVAR',
            variant: 'primary',
            disabled: busy,
            onPress: () => {
              handleConfirmArchive().catch(() => {});
            },
          },
        ]}
      />

      {/* Delete Confirmation Modal (RN-66 / RN-67 / E4-23) */}
      <DialogModal
        visible={deleteModalVisible}
        cardTitle="EXCLUIR TREINO"
        title={`Excluir "${detail.routine.name}"?`}
        message="Este treino nunca foi realizado e será apagado definitivamente. Esta ação não pode ser desfeita."
        onDismiss={() => setDeleteModalVisible(false)}
        actions={[
          {
            label: 'CANCELAR',
            variant: 'secondary',
            disabled: busy,
            onPress: () => setDeleteModalVisible(false),
          },
          {
            label: busy ? 'EXCLUINDO...' : 'EXCLUIR',
            variant: 'danger',
            disabled: busy,
            onPress: () => {
              handleConfirmDelete().catch(() => {});
            },
          },
        ]}
      />
    </Screen>
  );
}
