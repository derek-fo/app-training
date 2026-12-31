import React from 'react';
import {
  Platform,
  Pressable,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  CopyPlus,
  Dumbbell,
  Flame,
  GripVertical,
  Minus,
  Plus,
  Timer,
  Trash2,
} from 'lucide-react-native';
import { ExerciseImage } from '@/components/exercises/ExerciseImage';
import { Badge, FramedCard } from '@/components/ui';
import type { DraggableItemControls } from '@/components/workouts/DraggableOrderList';
import type { ExerciseRecord, SetKind } from '@/db/types';
import {
  ARM_SUBGROUP_LABEL,
  EXERCISE_TYPE_LABEL,
  MUSCLE_GROUP_LABEL,
} from '@/features/exercises/labels';
import type { DraftExerciseItem, DraftSetItem } from '@/features/workouts/types';
import {
  formatRestSeconds,
  parseRestSeconds,
  WORKOUT_LIMITS,
} from '@/features/workouts/validation';
import { COLORS } from '@/theme/tokens';

interface ExerciseBuilderCardProps {
  item: DraftExerciseItem;
  exercise?: ExerciseRecord;
  position: number;
  occurrenceIndex: number;
  totalOccurrences: number;
  error?: string;
  dragControls: DraggableItemControls;
  onChangeRestText: (clientId: string, text: string) => void;
  onStepRest: (clientId: string, deltaSeconds: number) => void;
  onAddSet: (clientId: string) => void;
  onRemoveSet: (clientId: string, setClientId: string) => void;
  onToggleSetKind: (
    clientId: string,
    setClientId: string,
    nextKind: SetKind,
  ) => void;
  onUpdateSetField: (
    clientId: string,
    setClientId: string,
    field: 'weightText' | 'repsText' | 'durationText',
    value: string,
  ) => void;
  onRepeatExercise: (exerciseId: string) => void;
  onRemoveAppearance: (clientId: string) => void;
}

const INPUT_FLEX_STYLE = { flex: 1, minWidth: 0 } as const;

function ExerciseBuilderCardComponent({
  item,
  exercise,
  position,
  occurrenceIndex,
  totalOccurrences,
  error,
  dragControls,
  onChangeRestText,
  onStepRest,
  onAddSet,
  onRemoveSet,
  onToggleSetKind,
  onUpdateSetField,
  onRepeatExercise,
  onRemoveAppearance,
}: ExerciseBuilderCardProps) {
  const { fontScale } = useWindowDimensions();
  const nativeFieldColMinWidth =
    Platform.OS !== 'web' && fontScale > 1.25
      ? Math.round(108 * fontScale)
      : undefined;
  const nativeFooterBtnMinWidth =
    Platform.OS !== 'web' && fontScale > 1.25
      ? Math.round(130 * fontScale)
      : undefined;

  const exerciseType = exercise?.exerciseType ?? item.exerciseTypeSnapshot;
  const exerciseName = exercise?.name ?? item.exerciseNameSnapshot;
  const isArchived = Boolean(exercise?.archived);
  const weightPerDumbbell = Boolean(exercise?.weightPerDumbbell);

  const groupLabel = exercise
    ? exercise.muscleGroup === 'braco' && exercise.muscleSubgroup
      ? `${MUSCLE_GROUP_LABEL.braco} · ${ARM_SUBGROUP_LABEL[exercise.muscleSubgroup]}`
      : MUSCLE_GROUP_LABEL[exercise.muscleGroup]
    : '';

  const restParsed = parseRestSeconds(item.restSecondsText);
  const restDisplay = restParsed.ok ? formatRestSeconds(restParsed.value) : '';
  const canDecreaseRest =
    !restParsed.ok || restParsed.value > WORKOUT_LIMITS.MIN_REST_SECONDS;
  const canIncreaseRest =
    !restParsed.ok || restParsed.value < WORKOUT_LIMITS.MAX_REST_SECONDS;

  const cardCode = `#${String(position + 1).padStart(2, '0')}`;
  const rightHeaderLabel =
    totalOccurrences > 1
      ? `${occurrenceIndex}ª DE ${totalOccurrences}`
      : EXERCISE_TYPE_LABEL[exerciseType];

  let workingNumber = 0;

  const webHandleProps =
    Platform.OS === 'web' && dragControls.dragHandleProps.onWebPointerDown
      ? ({
          onPointerDown: dragControls.dragHandleProps.onWebPointerDown,
          style: { cursor: 'grab', touchAction: 'none' },
        } as Record<string, unknown>)
      : {};

  return (
    <FramedCard
      title={`EXERCÍCIO ${cardCode}`}
      rightLabel={rightHeaderLabel}
      accent={dragControls.isDragging || Boolean(error)}
      bodyClassName="p-3.5"
    >
      <View className="gap-3.5">
        {/* Top info row */}
        <View className="flex-row items-start gap-3">
          {exercise && (
            <ExerciseImage
              relativePath={exercise.imageUri}
              muscleGroup={exercise.muscleGroup}
              size={54}
            />
          )}

          <View className="flex-1 min-w-0 gap-1.5">
            <Text className="font-sans-semi text-[15px] leading-[20px] text-text">
              {exerciseName}
            </Text>

            <View className="flex-row flex-wrap items-center gap-1.5">
              {groupLabel ? <Badge label={groupLabel} variant="neutral" /> : null}
              {totalOccurrences > 1 && (
                <Badge
                  label={`${occurrenceIndex}ª aparição`}
                  variant="amber"
                />
              )}
              {isArchived && <Badge label="Oculto" variant="error" />}
            </View>
          </View>
        </View>

        {/* Order & Remove toolbar (fits cleanly at 320px and large fonts) */}
        <View className="flex-row flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-border">
          <View className="flex-row flex-wrap items-center gap-1.5">
            {dragControls.total > 1 && (
              <View
                {...dragControls.dragHandleProps.panHandlers}
                {...webHandleProps}
                accessibilityRole="adjustable"
                accessibilityLabel={`Arrastar ${exerciseName} para reordenar`}
                className="min-w-[44px] min-h-[44px] px-2.5 bg-surface-elevated border border-border flex-row items-center justify-center gap-1"
              >
                <GripVertical size={16} color={COLORS.amber} />
                <Text className="font-mono-bold text-[10px] text-text-secondary uppercase">
                  MOVER
                </Text>
              </View>
            )}

            {dragControls.total > 1 && (
              <>
                <Pressable
                  onPress={dragControls.moveUp}
                  disabled={!dragControls.canMoveUp}
                  accessibilityRole="button"
                  accessibilityLabel={`Subir ${exerciseName}`}
                  className={`min-w-[44px] min-h-[44px] items-center justify-center bg-surface-elevated border border-border ${
                    dragControls.canMoveUp ? 'active:opacity-75' : 'opacity-35'
                  }`}
                >
                  <ChevronUp size={18} color={COLORS.text} />
                </Pressable>
                <Pressable
                  onPress={dragControls.moveDown}
                  disabled={!dragControls.canMoveDown}
                  accessibilityRole="button"
                  accessibilityLabel={`Descer ${exerciseName}`}
                  className={`min-w-[44px] min-h-[44px] items-center justify-center bg-surface-elevated border border-border ${
                    dragControls.canMoveDown ? 'active:opacity-75' : 'opacity-35'
                  }`}
                >
                  <ChevronDown size={18} color={COLORS.text} />
                </Pressable>
              </>
            )}
          </View>

          <Pressable
            onPress={() => onRemoveAppearance(item.clientId)}
            accessibilityRole="button"
            accessibilityLabel={`Remover ${exerciseName}`}
            className="min-h-[44px] px-3 flex-row items-center gap-1.5 bg-surface-elevated border border-error/60 active:opacity-75"
          >
            <Trash2 size={15} color={COLORS.error} />
            <Text className="font-display-semi text-[11px] tracking-[0.8px] text-error uppercase">
              REMOVER
            </Text>
          </Pressable>
        </View>

        {/* Dumbbell notice (RN-12 / E4-05) */}
        {weightPerDumbbell && (
          <View className="bg-surface-elevated border border-amber px-3 py-2 flex-row items-center gap-2">
            <Dumbbell size={15} color={COLORS.amber} />
            <Text className="font-sans-medium text-[12px] leading-[17px] text-amber-light flex-1">
              Usa dois halteres: informe o kg de cada halter.
            </Text>
          </View>
        )}

        {/* Validation error specific to this appearance (E4-20) */}
        {error && (
          <View className="bg-surface-elevated border border-error px-3 py-2.5 flex-row items-start gap-2">
            <AlertTriangle size={15} color={COLORS.error} />
            <Text className="font-sans text-[12px] leading-[17px] text-error flex-1">
              {error}
            </Text>
          </View>
        )}

        {/* Rest timer control (RN-28 / E4-07 / B-20) */}
        <View className="gap-1.5 bg-bg/60 border border-border p-2.5">
          <View className="flex-row flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <View className="flex-row items-center gap-1.5 shrink min-w-0">
              <View className="shrink-0">
                <Timer size={14} color={COLORS.amber} />
              </View>
              <Text className="font-display-semi text-[11px] tracking-[1px] text-text-secondary uppercase shrink min-w-0">
                DESCANSO (SEGUNDOS)
              </Text>
            </View>
            {restDisplay ? (
              <Text className="font-mono-bold text-[11px] text-amber-light shrink-0">
                {restDisplay}
              </Text>
            ) : null}
          </View>

          <View className="flex-row items-center gap-2 min-w-0">
            <Pressable
              onPress={() => onStepRest(item.clientId, -15)}
              disabled={!canDecreaseRest}
              accessibilityRole="button"
              accessibilityLabel={`Diminuir descanso de ${exerciseName}`}
              className={`shrink-0 min-w-[44px] min-h-[44px] bg-surface-elevated border border-border items-center justify-center ${
                canDecreaseRest ? 'active:opacity-75' : 'opacity-35'
              }`}
            >
              <Minus size={15} color={COLORS.text} />
            </Pressable>

            <View className="flex-1 min-w-0 overflow-hidden bg-surface-elevated border border-border px-2.5 min-h-[44px] flex-row items-center">
              <TextInput
                value={item.restSecondsText}
                onChangeText={(text) => onChangeRestText(item.clientId, text)}
                keyboardType="number-pad"
                placeholder="90"
                placeholderTextColor={COLORS.textSecondary}
                accessibilityLabel={`Descanso em segundos de ${exerciseName}`}
                style={INPUT_FLEX_STYLE}
                className="min-w-0 py-2 font-mono-bold text-[15px] text-text text-center"
              />
              <Text className="shrink-0 font-mono text-[11px] text-text-secondary ml-1">
                s
              </Text>
            </View>

            <Pressable
              onPress={() => onStepRest(item.clientId, 15)}
              disabled={!canIncreaseRest}
              accessibilityRole="button"
              accessibilityLabel={`Aumentar descanso de ${exerciseName}`}
              className={`shrink-0 min-w-[44px] min-h-[44px] bg-surface-elevated border border-border items-center justify-center ${
                canIncreaseRest ? 'active:opacity-75' : 'opacity-35'
              }`}
            >
              <Plus size={15} color={COLORS.text} />
            </Pressable>
          </View>
        </View>

        {/* Sets list */}
        <View className="gap-2">
          <View className="flex-row flex-wrap items-center justify-between gap-1">
            <Text className="font-display-semi text-[11px] tracking-[1.1px] text-text-secondary uppercase">
              SÉRIES ({item.sets.length})
            </Text>
            <Text className="font-sans text-[11px] text-text-secondary">
              Toque no tipo para alternar
            </Text>
          </View>

          {item.sets.length === 0 ? (
            <View className="bg-surface-elevated border border-border p-3">
              <Text className="font-sans text-[13px] text-text-secondary">
                Nenhuma série configurada. Adicione ao menos 1 série válida.
              </Text>
            </View>
          ) : (
            item.sets.map((s: DraftSetItem, setIdx: number) => {
              const isWarmup = s.setKind === 'warmup';
              if (!isWarmup) {
                workingNumber += 1;
              }
              const badgeCode = isWarmup ? 'AQ' : `S${workingNumber}`;

              return (
                <View
                  key={s.clientId}
                  className="bg-surface-elevated border border-border p-2.5 gap-2"
                >
                  {/* Row header: Set type toggle + remove set */}
                  <View className="flex-row flex-wrap items-center justify-between gap-2">
                    <Pressable
                      onPress={() =>
                        onToggleSetKind(
                          item.clientId,
                          s.clientId,
                          isWarmup ? 'working' : 'warmup',
                        )
                      }
                      accessibilityRole="button"
                      accessibilityLabel={`Série ${setIdx + 1}: ${
                        isWarmup ? 'Aquecimento' : 'Válida'
                      }. Toque para alternar`}
                      className={`shrink min-w-0 max-w-full min-h-[40px] px-2.5 py-1 flex-row items-center gap-1.5 border active:opacity-80 ${
                        isWarmup
                          ? 'bg-graphite border-border'
                          : 'bg-amber border-amber-light'
                      }`}
                    >
                      {isWarmup ? (
                        <View className="shrink-0">
                          <Flame size={13} color={COLORS.amberLight} />
                        </View>
                      ) : null}
                      <Text
                        className={`font-mono-bold text-[11px] uppercase shrink min-w-0 ${
                          isWarmup ? 'text-text' : 'text-text-on-amber'
                        }`}
                      >
                        {badgeCode} · {isWarmup ? 'AQUECIMENTO' : 'VÁLIDA'}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => onRemoveSet(item.clientId, s.clientId)}
                      accessibilityRole="button"
                      accessibilityLabel={`Remover série ${setIdx + 1} de ${exerciseName}`}
                      className="shrink-0 min-w-[44px] min-h-[40px] items-center justify-center bg-bg border border-border active:opacity-75"
                    >
                      <Trash2 size={15} color={COLORS.textSecondary} />
                    </Pressable>
                  </View>

                  {/* Fields according to exercise type (RN-11 / E4-04 / E4-16 / E4-43 / E4-44 / B-20) */}
                  {exerciseType === 'tempo' ? (
                    <View className="gap-1 min-w-0">
                      <Text className="font-mono text-[10px] tracking-[0.8px] text-text-secondary uppercase">
                        TEMPO (SEGUNDOS · OPCIONAL)
                      </Text>
                      <View className="flex-row items-center bg-bg border border-border px-2.5 min-h-[44px] min-w-0 overflow-hidden">
                        <TextInput
                          value={s.durationText}
                          onChangeText={(val) =>
                            onUpdateSetField(
                              item.clientId,
                              s.clientId,
                              'durationText',
                              val,
                            )
                          }
                          keyboardType="number-pad"
                          placeholder="—"
                          placeholderTextColor={COLORS.textSecondary}
                          accessibilityLabel={`Tempo em segundos da série ${setIdx + 1}`}
                          style={INPUT_FLEX_STYLE}
                          className="min-w-0 py-2 font-mono-bold text-[15px] text-text"
                        />
                        <Text className="shrink-0 font-mono text-[11px] text-text-secondary ml-1.5">
                          s
                        </Text>
                      </View>
                    </View>
                  ) : exerciseType === 'peso_corporal' ? (
                    <View className="flex-row flex-wrap gap-2 min-w-0">
                      <View
                        style={
                          nativeFieldColMinWidth !== undefined
                            ? { minWidth: nativeFieldColMinWidth }
                            : undefined
                        }
                        className="flex-1 min-w-[6.75rem] gap-1"
                      >
                        <Text className="font-mono text-[10px] tracking-[0.8px] text-text-secondary uppercase">
                          REPS
                        </Text>
                        <View className="flex-row items-center bg-bg border border-border px-2.5 min-h-[44px] min-w-0 overflow-hidden">
                          <TextInput
                            value={s.repsText}
                            onChangeText={(val) =>
                              onUpdateSetField(
                                item.clientId,
                                s.clientId,
                                'repsText',
                                val,
                              )
                            }
                            keyboardType="number-pad"
                            placeholder="—"
                            placeholderTextColor={COLORS.textSecondary}
                            accessibilityLabel={`Repetições da série ${setIdx + 1}`}
                            style={INPUT_FLEX_STYLE}
                            className="min-w-0 py-2 font-mono-bold text-[15px] text-text"
                          />
                        </View>
                      </View>

                      <View
                        style={
                          nativeFieldColMinWidth !== undefined
                            ? { minWidth: nativeFieldColMinWidth }
                            : undefined
                        }
                        className="flex-1 min-w-[6.75rem] gap-1"
                      >
                        <Text className="font-mono text-[10px] tracking-[0.8px] text-text-secondary uppercase">
                          CARGA EXTRA
                        </Text>
                        <View className="flex-row items-center bg-bg border border-border px-2.5 min-h-[44px] min-w-0 overflow-hidden">
                          <TextInput
                            value={s.weightText}
                            onChangeText={(val) =>
                              onUpdateSetField(
                                item.clientId,
                                s.clientId,
                                'weightText',
                                val,
                              )
                            }
                            keyboardType="decimal-pad"
                            placeholder="opc."
                            placeholderTextColor={COLORS.textSecondary}
                            accessibilityLabel={`Carga extra em kg da série ${setIdx + 1}`}
                            style={INPUT_FLEX_STYLE}
                            className="min-w-0 py-2 font-mono-bold text-[15px] text-text"
                          />
                          <Text className="shrink-0 font-mono text-[10px] text-text-secondary ml-1">
                            kg
                          </Text>
                        </View>
                      </View>
                    </View>
                  ) : (
                    <View className="flex-row flex-wrap gap-2 min-w-0">
                      <View
                        style={
                          nativeFieldColMinWidth !== undefined
                            ? { minWidth: nativeFieldColMinWidth }
                            : undefined
                        }
                        className="flex-1 min-w-[6.75rem] gap-1"
                      >
                        <Text className="font-mono text-[10px] tracking-[0.8px] text-text-secondary uppercase">
                          {weightPerDumbbell ? 'KG (CADA)' : 'KG'}
                        </Text>
                        <View className="flex-row items-center bg-bg border border-border px-2.5 min-h-[44px] min-w-0 overflow-hidden">
                          <TextInput
                            value={s.weightText}
                            onChangeText={(val) =>
                              onUpdateSetField(
                                item.clientId,
                                s.clientId,
                                'weightText',
                                val,
                              )
                            }
                            keyboardType="decimal-pad"
                            placeholder="—"
                            placeholderTextColor={COLORS.textSecondary}
                            accessibilityLabel={`Carga em kg da série ${setIdx + 1}`}
                            style={INPUT_FLEX_STYLE}
                            className="min-w-0 py-2 font-mono-bold text-[15px] text-text"
                          />
                          <Text className="shrink-0 font-mono text-[10px] text-text-secondary ml-1">
                            kg
                          </Text>
                        </View>
                      </View>

                      <View
                        style={
                          nativeFieldColMinWidth !== undefined
                            ? { minWidth: nativeFieldColMinWidth }
                            : undefined
                        }
                        className="flex-1 min-w-[6.75rem] gap-1"
                      >
                        <Text className="font-mono text-[10px] tracking-[0.8px] text-text-secondary uppercase">
                          REPS
                        </Text>
                        <View className="flex-row items-center bg-bg border border-border px-2.5 min-h-[44px] min-w-0 overflow-hidden">
                          <TextInput
                            value={s.repsText}
                            onChangeText={(val) =>
                              onUpdateSetField(
                                item.clientId,
                                s.clientId,
                                'repsText',
                                val,
                              )
                            }
                            keyboardType="number-pad"
                            placeholder="—"
                            placeholderTextColor={COLORS.textSecondary}
                            accessibilityLabel={`Repetições da série ${setIdx + 1}`}
                            style={INPUT_FLEX_STYLE}
                            className="min-w-0 py-2 font-mono-bold text-[15px] text-text"
                          />
                        </View>
                      </View>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>

        {/* Card footer: Add set + Repeat exercise (RN-72 / E4-41: hidden exercises do NOT have Repeat) */}
        <View className="flex-row flex-wrap gap-2 pt-1">
          <Pressable
            onPress={() => onAddSet(item.clientId)}
            accessibilityRole="button"
            style={
              nativeFooterBtnMinWidth !== undefined
                ? { minWidth: nativeFooterBtnMinWidth }
                : undefined
            }
            className="flex-1 min-w-[8.25rem] min-h-[44px] px-3 py-2 bg-graphite border border-border flex-row items-center justify-center gap-1.5 active:opacity-80"
          >
            <View className="shrink-0">
              <Plus size={15} color={COLORS.amber} />
            </View>
            <Text className="font-display-semi text-[11px] tracking-[1px] text-text uppercase shrink min-w-0 text-center">
              ADICIONAR SÉRIE
            </Text>
          </Pressable>

          {!isArchived && (
            <Pressable
              onPress={() => onRepeatExercise(item.exerciseId)}
              accessibilityRole="button"
              style={
                nativeFooterBtnMinWidth !== undefined
                  ? { minWidth: nativeFooterBtnMinWidth }
                  : undefined
              }
              className="flex-1 min-w-[8.25rem] min-h-[44px] px-3 py-2 bg-surface-elevated border border-amber/60 flex-row items-center justify-center gap-1.5 active:opacity-80"
            >
              <View className="shrink-0">
                <CopyPlus size={15} color={COLORS.amber} />
              </View>
              <Text className="font-display-semi text-[11px] tracking-[1px] text-amber-light uppercase shrink min-w-0 text-center">
                REPETIR EXERCÍCIO
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </FramedCard>
  );
}

export const ExerciseBuilderCard = React.memo(ExerciseBuilderCardComponent);
