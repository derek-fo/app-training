import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import {
  router,
  useFocusEffect,
  useLocalSearchParams,
  usePreventRemove,
} from 'expo-router';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Dumbbell,
  Plus,
  Save,
  X,
} from 'lucide-react-native';
import { ExerciseList } from '@/components/exercises/ExerciseList';
import {
  Badge,
  Button,
  Card,
  DialogModal,
  EmptyState,
  ErrorState,
  FramedCard,
  NumberedRow,
  Screen,
  SectionTitle,
  TextField,
} from '@/components/ui';
import {
  DraggableOrderList,
  type DraggableItemControls,
} from '@/components/workouts/DraggableOrderList';
import { ExerciseBuilderCard } from '@/components/workouts/ExerciseBuilderCard';
import {
  exerciseRepository,
  routineDraftRepository,
  routineRepository,
  settingsRepository,
} from '@/db/repositories';
import {
  getEditWorkoutDraftKey,
  NEW_WORKOUT_DRAFT_KEY,
} from '@/db/repositories/routineDraftRepository';
import type {
  ExerciseRecord,
  MuscleGroup,
  SetKind,
  WorkoutBuilderStep,
} from '@/db/types';
import {
  MUSCLE_GROUP_LABEL,
  MUSCLE_GROUP_ORDER,
} from '@/features/exercises/labels';
import type {
  DraftExerciseItem,
  RoutineDraftPayload,
} from '@/features/workouts/types';
import {
  buildRoutineContentSignature,
  countNameChars,
  createDraftExerciseItem,
  createEmptyDraftSet,
  formatRestSeconds,
  isNewWorkoutDirty,
  parseRestSeconds,
  reconcileDraftWithExercises,
  routineDetailToDraftPayload,
  shouldConfirmDeselectExercise,
  validateWorkoutDraft,
  WORKOUT_LIMITS,
  type WorkoutValidationErrors,
} from '@/features/workouts/validation';
import { useNavigationLock } from '@/hooks/useNavigationLock';
import { COLORS } from '@/theme/tokens';

const STEPS: { id: WorkoutBuilderStep; number: string; label: string }[] = [
  { id: 'groups', number: '01', label: 'Grupos' },
  { id: 'exercises', number: '02', label: 'Exercícios' },
  { id: 'sets', number: '03', label: 'Séries' },
  { id: 'name', number: '04', label: 'Nome' },
];

function rebuildValidationSummary(
  errors: WorkoutValidationErrors,
): WorkoutValidationErrors | null {
  const summary: string[] = [];
  if (errors.name) summary.push(errors.name);
  if (errors.exercises) summary.push(errors.exercises);
  for (const msg of Object.values(errors.itemErrors)) {
    for (const line of msg.split('\n')) {
      if (line.trim()) summary.push(line);
    }
  }
  if (summary.length === 0) return null;
  return {
    ...errors,
    summary,
  };
}

export default function WorkoutBuilderScreen() {
  const { routineId, resumeDraft } = useLocalSearchParams<{
    routineId?: string;
    resumeDraft?: string;
  }>();
  const { runNavigation } = useNavigationLock();

  const isEditing = Boolean(routineId);
  const draftKey = routineId
    ? getEditWorkoutDraftKey(routineId)
    : NEW_WORKOUT_DRAFT_KEY;

  const [loading, setLoading] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [allExercises, setAllExercises] = useState<ExerciseRecord[]>([]);
  const [defaultRestSeconds, setDefaultRestSeconds] = useState(90);

  const [step, setStep] = useState<WorkoutBuilderStep>(
    isEditing ? 'sets' : 'groups',
  );
  const [selectedGroups, setSelectedGroups] = useState<MuscleGroup[]>([]);
  const [items, setItems] = useState<DraftExerciseItem[]>([]);
  const [name, setName] = useState('');

  const [baselineSignature, setBaselineSignature] = useState<string>('');
  const [duplicateRoutineName, setDuplicateRoutineName] = useState<string | null>(
    null,
  );
  const [removedDraftNames, setRemovedDraftNames] = useState<string[]>([]);
  const [repeatNotice, setRepeatNotice] = useState<string | null>(null);
  const [draftSaveError, setDraftSaveError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] =
    useState<WorkoutValidationErrors | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isDraggingExercise, setIsDraggingExercise] = useState(false);

  // Modals & exit guard
  const [allowExit, setAllowExit] = useState(false);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const [deselectConfirm, setDeselectConfirm] = useState<{
    exercise: ExerciseRecord;
    count: number;
    hasFilledValues: boolean;
  } | null>(null);

  const submittingRef = useRef(false);
  const discardingRef = useRef(false);
  const exitingOrSavedRef = useRef(false);
  // B-15: esta tela só pode apagar automaticamente um rascunho que ela carregou ou criou
  const ownsDraftRef = useRef(false);
  const pendingRepeatRef = useRef<(() => void) | null>(null);
  const draftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepScrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(
    null,
  );

  const allExercisesById = useMemo(() => {
    const map = new Map<string, ExerciseRecord>();
    for (const ex of allExercises) {
      map.set(ex.id, ex);
    }
    return map;
  }, [allExercises]);

  const activeExercises = useMemo(
    () => allExercises.filter((ex) => !ex.archived),
    [allExercises],
  );

  const exerciseCountById = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      map.set(item.exerciseId, (map.get(item.exerciseId) ?? 0) + 1);
    }
    return map;
  }, [items]);

  const appearanceStructureKey = items
    .map((item) => `${item.clientId}:${item.exerciseId}`)
    .join('|');

  const appearanceCounts = useMemo(() => {
    const pairs = appearanceStructureKey
      ? appearanceStructureKey.split('|').map((entry) => entry.split(':'))
      : [];
    const totals = new Map<string, number>();
    for (const [, exerciseId] of pairs) {
      totals.set(exerciseId, (totals.get(exerciseId) ?? 0) + 1);
    }
    const seen = new Map<string, number>();
    const map = new Map<
      string,
      { occurrenceIndex: number; totalOccurrences: number }
    >();
    for (const [clientId, exerciseId] of pairs) {
      const occ = (seen.get(exerciseId) ?? 0) + 1;
      seen.set(exerciseId, occ);
      map.set(clientId, {
        occurrenceIndex: occ,
        totalOccurrences: totals.get(exerciseId) ?? 1,
      });
    }
    return map;
  }, [appearanceStructureKey]);

  const isDirty = useMemo(() => {
    if (!hydrated) return false;
    if (isEditing) {
      return buildRoutineContentSignature(name, items) !== baselineSignature;
    }
    return isNewWorkoutDirty({ selectedGroups, name, items });
  }, [baselineSignature, hydrated, isEditing, items, name, selectedGroups]);

  const latestStateRef = useRef({
    isDirty: false,
    step: step as WorkoutBuilderStep,
    payload: { selectedGroups, name, items } as RoutineDraftPayload,
    draftKey,
    routineId: routineId ?? null,
    defaultRestSeconds,
    allExercisesById,
  });

  useEffect(() => {
    latestStateRef.current = {
      isDirty,
      step,
      payload: { selectedGroups, name, items },
      draftKey,
      routineId: routineId ?? null,
      defaultRestSeconds,
      allExercisesById,
    };
  }, [
    allExercisesById,
    defaultRestSeconds,
    draftKey,
    isDirty,
    items,
    name,
    routineId,
    selectedGroups,
    step,
  ]);

  // Initial load: exercises, settings, saved routine (if editing), and draft (if resuming)
  useEffect(() => {
    let active = true;
    ownsDraftRef.current = false;

    (async () => {
      try {
        const [exercisesList, settings, detail, savedDraft] = await Promise.all([
          exerciseRepository.list({ includeArchived: true }),
          settingsRepository.get(),
          routineId ? routineRepository.getDetail(routineId) : Promise.resolve(null),
          resumeDraft === '1'
            ? routineDraftRepository.getByKey(draftKey)
            : Promise.resolve(null),
        ]);

        if (!active) return;

        if (routineId && !detail) {
          setLoadError('Este treino não foi encontrado.');
          setLoading(false);
          return;
        }

        const exercisesMap = new Map<string, ExerciseRecord>();
        for (const ex of exercisesList) {
          exercisesMap.set(ex.id, ex);
        }

        setAllExercises(exercisesList);
        setDefaultRestSeconds(settings.defaultRestSeconds);

        let initialBaseline = '';
        if (detail) {
          const savedPayload = routineDetailToDraftPayload(detail);
          initialBaseline = buildRoutineContentSignature(
            savedPayload.name,
            savedPayload.items,
          );
          setBaselineSignature(initialBaseline);

          if (savedDraft) {
            ownsDraftRef.current = true;
            const reconciled = reconcileDraftWithExercises(
              savedDraft.payload,
              exercisesMap,
            );
            setSelectedGroups(reconciled.payload.selectedGroups);
            setItems(reconciled.payload.items);
            setName(reconciled.payload.name);
            setStep(savedDraft.currentStep);
            setRemovedDraftNames(reconciled.removedExerciseNames);
          } else {
            setSelectedGroups(savedPayload.selectedGroups);
            setItems(savedPayload.items);
            setName(savedPayload.name);
            setStep('sets');
            setRemovedDraftNames([]);
          }
        } else if (savedDraft) {
          ownsDraftRef.current = true;
          const reconciled = reconcileDraftWithExercises(
            savedDraft.payload,
            exercisesMap,
          );
          setSelectedGroups(reconciled.payload.selectedGroups);
          setItems(reconciled.payload.items);
          setName(reconciled.payload.name);
          setStep(savedDraft.currentStep);
          setRemovedDraftNames(reconciled.removedExerciseNames);
        } else {
          setSelectedGroups([]);
          setItems([]);
          setName('');
          setStep('groups');
          setRemovedDraftNames([]);
        }

        setHydrated(true);
        setLoadError(null);
      } catch {
        if (active) {
          setLoadError('Não foi possível carregar os dados para montar o treino.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [draftKey, reloadTick, resumeDraft, routineId]);

  // Refresh exercises catalog when returning from /exercises/form (RN-61)
  useFocusEffect(
    useCallback(() => {
      if (!hydrated) return;
      let active = true;
      exerciseRepository
        .list({ includeArchived: true })
        .then((list) => {
          if (!active) return;
          setAllExercises(list);
        })
        .catch(() => {});
      return () => {
        active = false;
      };
    }, [hydrated]),
  );

  // Live duplicate routine name warning (RN-75 / E4-45)
  useEffect(() => {
    let active = true;
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }

    routineRepository
      .findByNormalizedName(trimmed, routineId)
      .then((found) => {
        if (active) {
          setDuplicateRoutineName(found ? found.name : null);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [name, routineId]);

  const visibleDuplicateName = name.trim() ? duplicateRoutineName : null;

  // Persist or clear draft immediately (B-15: only delete drafts owned by this session)
  const flushDraft = useCallback(async () => {
    if (!hydrated || exitingOrSavedRef.current) return;
    if (draftTimerRef.current) {
      clearTimeout(draftTimerRef.current);
      draftTimerRef.current = null;
    }

    const current = latestStateRef.current;
    try {
      if (current.isDirty) {
        await routineDraftRepository.saveDraft({
          draftKey: current.draftKey,
          routineId: current.routineId,
          currentStep: current.step,
          payload: current.payload,
        });
        ownsDraftRef.current = true;
        setDraftSaveError(null);
      } else if (ownsDraftRef.current) {
        await routineDraftRepository.deleteDraft(current.draftKey);
        ownsDraftRef.current = false;
        setDraftSaveError(null);
      }
    } catch {
      if (current.isDirty) {
        setDraftSaveError(
          'Não foi possível salvar o rascunho automaticamente. Seus dados continuam nesta tela.',
        );
      }
    }
  }, [hydrated]);

  // Debounced auto-save on every change (< 0.5s, well under RN-69's 2s requirement)
  useEffect(() => {
    if (!hydrated || exitingOrSavedRef.current) return;

    if (draftTimerRef.current) {
      clearTimeout(draftTimerRef.current);
    }

    draftTimerRef.current = setTimeout(() => {
      draftTimerRef.current = null;
      flushDraft().catch(() => {});
    }, 350);

    return () => {
      if (draftTimerRef.current) {
        clearTimeout(draftTimerRef.current);
        draftTimerRef.current = null;
      }
    };
  }, [flushDraft, hydrated, isDirty, items, name, selectedGroups, step]);

  // Flush immediately when app goes to background or web page hides
  useEffect(() => {
    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'background' || nextState === 'inactive') {
        flushDraft().catch(() => {});
      }
    });

    const handlePageHide = () => {
      flushDraft().catch(() => {});
    };

    const handleVisibility = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        flushDraft().catch(() => {});
      }
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.addEventListener('pagehide', handlePageHide);
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', handleVisibility);
      }
    }

    return () => {
      appStateSub.remove();
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.removeEventListener('pagehide', handlePageHide);
        if (typeof document !== 'undefined') {
          document.removeEventListener('visibilitychange', handleVisibility);
        }
      }
    };
  }, [flushDraft]);

  // Keep active step visible on narrow screens (B-19)
  useEffect(() => {
    if (!stepScrollRef.current) return;
    if (step === 'groups') {
      stepScrollRef.current.scrollTo({ x: 0, animated: true });
    } else if (step === 'name') {
      stepScrollRef.current.scrollToEnd({ animated: true });
    }
  }, [step]);

  // Intercept screen removal (Android hardware back, iOS swipe back, browser back) for RN-61
  const disablePrevention = usePreventRemove(isDirty && !allowExit, ({ repeat }) => {
    pendingRepeatRef.current = repeat;
    setExitModalVisible(true);
  });

  const navigateAway = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/workouts');
    }
  }, []);

  const handleRequestExit = useCallback(() => {
    if (!latestStateRef.current.isDirty) {
      exitingOrSavedRef.current = true;
      setAllowExit(true);
      disablePrevention();
      // B-15: só apaga rascunho se esta sessão tiver carregado/criado um
      if (ownsDraftRef.current) {
        ownsDraftRef.current = false;
        routineDraftRepository.deleteDraft(draftKey).catch(() => {});
      }
      navigateAway();
      return;
    }

    pendingRepeatRef.current = null;
    setExitModalVisible(true);
  }, [disablePrevention, draftKey, navigateAway]);

  const handleConfirmDiscard = useCallback(async () => {
    if (discardingRef.current) return;
    discardingRef.current = true;

    if (draftTimerRef.current) {
      clearTimeout(draftTimerRef.current);
      draftTimerRef.current = null;
    }

    exitingOrSavedRef.current = true;

    try {
      await routineDraftRepository.deleteDraft(draftKey);
      ownsDraftRef.current = false;
    } catch {
      // Proceed exiting even if draft cleanup fails
    }

    setAllowExit(true);
    setExitModalVisible(false);
    const repeat = pendingRepeatRef.current;
    pendingRepeatRef.current = null;

    if (repeat) {
      repeat();
    } else {
      disablePrevention();
      navigateAway();
    }
  }, [disablePrevention, draftKey, navigateAway]);

  const handleStepChange = useCallback(
    (nextStep: WorkoutBuilderStep) => {
      setStep(nextStep);
      setRepeatNotice(null);
      latestStateRef.current = { ...latestStateRef.current, step: nextStep };
      flushDraft().catch(() => {});
    },
    [flushDraft],
  );

  // Step 1: Toggle muscle group filter
  const handleToggleGroup = useCallback((group: MuscleGroup) => {
    setSelectedGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group],
    );
  }, []);

  // Step 2: Toggle exercise in selection list (RN-72, RN-79, E4-40, E4-53, E4-54, E4-55)
  const handleToggleExercise = useCallback((exercise: ExerciseRecord) => {
    setValidationErrors((prev) => {
      if (!prev || !prev.exercises) return prev;
      return rebuildValidationSummary({ ...prev, exercises: undefined });
    });

    const currentItems = latestStateRef.current.payload.items;
    const currentCount = currentItems.filter(
      (item) => item.exerciseId === exercise.id,
    ).length;

    if (currentCount === 0) {
      const nextItem = createDraftExerciseItem(
        exercise,
        latestStateRef.current.defaultRestSeconds,
      );
      setItems((prev) => [...prev, nextItem]);
      return;
    }

    const check = shouldConfirmDeselectExercise(currentItems, exercise.id);
    if (!check.confirm) {
      setItems((prev) => prev.filter((item) => item.exerciseId !== exercise.id));
      return;
    }

    setDeselectConfirm({
      exercise,
      count: check.count,
      hasFilledValues: check.hasFilledValues,
    });
  }, []);

  const handleConfirmDeselect = useCallback(() => {
    if (!deselectConfirm) return;
    const targetId = deselectConfirm.exercise.id;
    setItems((prev) => prev.filter((item) => item.exerciseId !== targetId));
    setValidationErrors(null);
    setDeselectConfirm(null);
  }, [deselectConfirm]);

  // Step 3: Stable exercise appearance actions (B-17 + memoized card perf)
  const clearItemValidationError = useCallback((clientId: string) => {
    setValidationErrors((prev) => {
      if (!prev || !prev.itemErrors[clientId]) return prev;
      const nextItemErrors = { ...prev.itemErrors };
      delete nextItemErrors[clientId];
      return rebuildValidationSummary({ ...prev, itemErrors: nextItemErrors });
    });
  }, []);

  const updateItem = useCallback(
    (
      clientId: string,
      updater: (item: DraftExerciseItem) => DraftExerciseItem,
    ) => {
      clearItemValidationError(clientId);
      setItems((prev) =>
        prev.map((item) => (item.clientId === clientId ? updater(item) : item)),
      );
    },
    [clearItemValidationError],
  );

  const handleChangeRestText = useCallback(
    (clientId: string, text: string) => {
      updateItem(clientId, (item) => ({ ...item, restSecondsText: text }));
    },
    [updateItem],
  );

  const handleStepRest = useCallback(
    (clientId: string, deltaSeconds: number) => {
      updateItem(clientId, (item) => {
        const parsed = parseRestSeconds(item.restSecondsText);
        if (!parsed.ok) {
          const trimmed = item.restSecondsText.trim();
          // Se o campo já tem número acima do limite (ex.: 4000), não altera para cima;
          // se diminuir, aproxima do limite ou traz para 3600
          if (/^\d+$/.test(trimmed)) {
            const rawNum = Number(trimmed);
            if (deltaSeconds > 0 && rawNum >= WORKOUT_LIMITS.MAX_REST_SECONDS) {
              return item;
            }
            if (deltaSeconds < 0 && rawNum > WORKOUT_LIMITS.MAX_REST_SECONDS) {
              return {
                ...item,
                restSecondsText: String(WORKOUT_LIMITS.MAX_REST_SECONDS),
              };
            }
          }
          const fallback = Math.min(
            WORKOUT_LIMITS.MAX_REST_SECONDS,
            Math.max(
              WORKOUT_LIMITS.MIN_REST_SECONDS,
              latestStateRef.current.defaultRestSeconds + deltaSeconds,
            ),
          );
          return { ...item, restSecondsText: String(fallback) };
        }
        const next = Math.min(
          WORKOUT_LIMITS.MAX_REST_SECONDS,
          Math.max(
            WORKOUT_LIMITS.MIN_REST_SECONDS,
            parsed.value + deltaSeconds,
          ),
        );
        return { ...item, restSecondsText: String(next) };
      });
    },
    [updateItem],
  );

  const handleAddSet = useCallback(
    (clientId: string) => {
      updateItem(clientId, (item) => ({
        ...item,
        sets: [...item.sets, createEmptyDraftSet('working')],
      }));
    },
    [updateItem],
  );

  const handleRemoveSet = useCallback(
    (clientId: string, setClientId: string) => {
      updateItem(clientId, (item) => ({
        ...item,
        sets: item.sets.filter((s) => s.clientId !== setClientId),
      }));
    },
    [updateItem],
  );

  const handleToggleSetKind = useCallback(
    (clientId: string, setClientId: string, nextKind: SetKind) => {
      updateItem(clientId, (item) => ({
        ...item,
        sets: item.sets.map((s) =>
          s.clientId === setClientId ? { ...s, setKind: nextKind } : s,
        ),
      }));
    },
    [updateItem],
  );

  const handleUpdateSetField = useCallback(
    (
      clientId: string,
      setClientId: string,
      field: 'weightText' | 'repsText' | 'durationText',
      value: string,
    ) => {
      updateItem(clientId, (item) => ({
        ...item,
        sets: item.sets.map((s) =>
          s.clientId === setClientId ? { ...s, [field]: value } : s,
        ),
      }));
    },
    [updateItem],
  );

  const handleRepeatExercise = useCallback((exerciseId: string) => {
    const exercise = latestStateRef.current.allExercisesById.get(exerciseId);
    if (!exercise || exercise.archived) return;
    const newItem = createDraftExerciseItem(
      exercise,
      latestStateRef.current.defaultRestSeconds,
    );
    setItems((prev) => [...prev, newItem]);
    setRepeatNotice(
      `"${exercise.name}" adicionado novamente no fim do treino.`,
    );
  }, []);

  const handleRemoveAppearance = useCallback((clientId: string) => {
    setItems((prev) => prev.filter((item) => item.clientId !== clientId));
    setValidationErrors((prev) => {
      if (!prev) return null;
      const nextItemErrors = { ...prev.itemErrors };
      delete nextItemErrors[clientId];
      return rebuildValidationSummary({ ...prev, itemErrors: nextItemErrors });
    });
  }, []);

  const keyExtractor = useCallback((item: DraftExerciseItem) => item.clientId, []);

  const renderExerciseCard = useCallback(
    (item: DraftExerciseItem, controls: DraggableItemControls) => {
      const labelInfo = appearanceCounts.get(item.clientId);
      return (
        <ExerciseBuilderCard
          item={item}
          exercise={allExercisesById.get(item.exerciseId)}
          position={controls.index}
          occurrenceIndex={labelInfo?.occurrenceIndex ?? 1}
          totalOccurrences={labelInfo?.totalOccurrences ?? 1}
          error={validationErrors?.itemErrors[item.clientId]}
          dragControls={controls}
          onChangeRestText={handleChangeRestText}
          onStepRest={handleStepRest}
          onAddSet={handleAddSet}
          onRemoveSet={handleRemoveSet}
          onToggleSetKind={handleToggleSetKind}
          onUpdateSetField={handleUpdateSetField}
          onRepeatExercise={handleRepeatExercise}
          onRemoveAppearance={handleRemoveAppearance}
        />
      );
    },
    [
      allExercisesById,
      appearanceCounts,
      handleAddSet,
      handleChangeRestText,
      handleRemoveAppearance,
      handleRemoveSet,
      handleRepeatExercise,
      handleStepRest,
      handleToggleSetKind,
      handleUpdateSetField,
      validationErrors,
    ],
  );

  // Step 4: Save routine (RN-62, RN-24, RN-21, RN-69, RN-78)
  const handleSave = async () => {
    if (submittingRef.current) return;
    setSaveError(null);

    const result = validateWorkoutDraft(name, items, allExercisesById);
    if (!result.ok) {
      setValidationErrors(result.errors);
      return;
    }

    setValidationErrors(null);
    submittingRef.current = true;
    setSubmitting(true);

    if (draftTimerRef.current) {
      clearTimeout(draftTimerRef.current);
      draftTimerRef.current = null;
    }

    try {
      if (isEditing && routineId) {
        await routineRepository.updateFull(routineId, result.data);
      } else {
        await routineRepository.saveNew(result.data);
      }

      ownsDraftRef.current = false;
      exitingOrSavedRef.current = true;
      setAllowExit(true);
      disablePrevention();
      navigateAway();
    } catch {
      submittingRef.current = false;
      setSubmitting(false);
      setSaveError('Não foi possível salvar o treino. Tente novamente.');
    }
  };

  const hasItemErrors = Boolean(
    validationErrors && Object.keys(validationErrors.itemErrors).length > 0,
  );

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
            onPress={navigateAway}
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
              setHydrated(false);
              setLoading(true);
              setLoadError(null);
              setReloadTick((v) => v + 1);
            }}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View className="flex-1 max-w-[560px] w-full self-center">
          {/* Top Bar */}
          <View className="px-4 pt-2 pb-2 flex-row flex-wrap items-center justify-between gap-2 border-b border-border">
            <Pressable
              onPress={handleRequestExit}
              accessibilityRole="button"
              accessibilityLabel="Sair da montagem"
              className="min-h-[48px] flex-row items-center gap-2 pr-3 active:opacity-70"
            >
              <ArrowLeft size={18} color={COLORS.text} />
              <Text className="font-display-semi text-[12px] tracking-[1.4px] text-text uppercase">
                SAIR
              </Text>
            </Pressable>

            <Badge
              label={isEditing ? 'Editar treino' : 'Novo treino'}
              variant={isEditing ? 'bone' : 'amber'}
            />
          </View>

          {/* 4-Step Bar (B-19: no truncation of EXERCÍCIOS; scrolls smoothly to 04 on 320px/large font) */}
          <View className="border-b border-border bg-surface">
            <ScrollView
              ref={stepScrollRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 10,
                paddingVertical: 8,
                gap: 6,
                alignItems: 'stretch',
              }}
            >
              {STEPS.map((s) => {
                const active = step === s.id;
                return (
                  <Pressable
                    key={s.id}
                    onPress={() => handleStepChange(s.id)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    className={`shrink-0 min-h-[44px] px-3 py-1.5 items-center justify-center border active:opacity-80 ${
                      active
                        ? 'bg-amber border-amber-light'
                        : 'bg-surface-elevated border-border'
                    }`}
                  >
                    <Text
                      className={`font-mono-bold text-[10px] tracking-[0.6px] uppercase ${
                        active ? 'text-text-on-amber/80' : 'text-text-secondary'
                      }`}
                    >
                      {s.number}
                    </Text>
                    <Text
                      className={`font-display-semi text-[11px] tracking-[0.5px] uppercase ${
                        active ? 'text-text-on-amber' : 'text-text'
                      }`}
                    >
                      {s.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Discreet draft auto-save warning */}
          {draftSaveError && (
            <View className="px-4 pt-2.5">
              <View className="bg-surface-elevated border border-amber/70 px-3 py-2 flex-row flex-wrap items-center gap-2">
                <View className="shrink-0">
                  <AlertTriangle size={14} color={COLORS.amber} />
                </View>
                <Text
                  style={{
                    flexGrow: 1,
                    flexShrink: 1,
                    flexBasis: 'auto',
                    maxWidth: '100%',
                  }}
                  className="font-sans text-[12px] leading-[16px] text-amber-light"
                >
                  {draftSaveError}
                </Text>
                <Pressable
                  onPress={() => {
                    flushDraft().catch(() => {});
                  }}
                  accessibilityRole="button"
                  className="min-h-[32px] px-2 justify-center border border-amber/60 active:opacity-75"
                >
                  <Text className="font-display-semi text-[10px] tracking-[0.6px] text-amber-light uppercase">
                    TENTAR
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setDraftSaveError(null)}
                  accessibilityRole="button"
                  accessibilityLabel="Fechar aviso de rascunho"
                  className="min-w-[32px] min-h-[32px] items-center justify-center -mr-1"
                >
                  <X size={14} color={COLORS.textSecondary} />
                </Pressable>
              </View>
            </View>
          )}

          {/* Draft reconciliation notice when deleted custom exercise was removed (E4-37) */}
          {removedDraftNames.length > 0 && (
            <View className="px-4 pt-3">
              <View className="bg-surface-elevated border border-amber p-3 flex-row items-start gap-2.5">
                <AlertTriangle size={16} color={COLORS.amber} />
                <View className="flex-1 gap-1">
                  <Text className="font-sans-semi text-[13px] text-amber-light">
                    {removedDraftNames.length === 1
                      ? 'Um exercício do rascunho foi removido porque não existe mais:'
                      : 'Alguns exercícios do rascunho foram removidos porque não existem mais:'}
                  </Text>
                  <Text className="font-sans text-[12px] leading-[17px] text-text">
                    {removedDraftNames.join(', ')}
                  </Text>
                </View>
                <Pressable
                  onPress={() => setRemovedDraftNames([])}
                  accessibilityRole="button"
                  accessibilityLabel="Fechar aviso"
                  className="min-w-[36px] min-h-[36px] items-center justify-center -mr-1 -mt-1"
                >
                  <X size={16} color={COLORS.textSecondary} />
                </Pressable>
              </View>
            </View>
          )}

          {/* STEP 1: GROUPS (RN-22, RN-23, RN-70) */}
          {step === 'groups' && (
            <ScrollView
              contentContainerStyle={{
                paddingHorizontal: 16,
                paddingTop: 16,
                paddingBottom: 24,
                gap: 16,
              }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <SectionTitle
                overline="ETAPA 1 DE 4"
                title="Grupos musculares"
                subtitle="Escolha um ou mais grupos para filtrar os exercícios. Você pode misturar grupos e buscar outros na próxima tela."
              />

              <View className="gap-2.5">
                {MUSCLE_GROUP_ORDER.map((group) => {
                  const selected = selectedGroups.includes(group);
                  const countInGroup = activeExercises.filter(
                    (ex) => ex.muscleGroup === group,
                  ).length;

                  return (
                    <Pressable
                      key={group}
                      onPress={() => handleToggleGroup(group)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: selected }}
                      className="active:opacity-80"
                    >
                      <Card active={selected} bodyClassName="p-3.5">
                        <View className="flex-row items-center justify-between gap-3 min-h-[40px]">
                          <View className="flex-1 min-w-0">
                            <Text className="font-display text-[17px] leading-[22px] text-text">
                              {MUSCLE_GROUP_LABEL[group]}
                            </Text>
                            <Text className="font-sans text-[12px] text-text-secondary mt-0.5">
                              {countInGroup}{' '}
                              {countInGroup === 1
                                ? 'exercício disponível'
                                : 'exercícios disponíveis'}
                            </Text>
                          </View>

                          <View
                            className={`w-7 h-7 border items-center justify-center shrink-0 ${
                              selected
                                ? 'bg-amber border-amber-light'
                                : 'bg-surface-elevated border-border'
                            }`}
                          >
                            {selected && (
                              <Check
                                size={16}
                                color={COLORS.textOnAmber}
                                strokeWidth={3}
                              />
                            )}
                          </View>
                        </View>
                      </Card>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          )}

          {/* STEP 2: EXERCISES SELECTION (RN-14, RN-22, RN-65, RN-70, RN-72, RN-79) */}
          {step === 'exercises' && (
            <View className="flex-1">
              <ExerciseList
                exercises={activeExercises}
                selectedGroups={selectedGroups}
                onChangeSelectedGroups={setSelectedGroups}
                onPressExercise={handleToggleExercise}
                isItemSelected={(ex) => (exerciseCountById.get(ex.id) ?? 0) > 0}
                onCreateExercise={(initialName) =>
                  runNavigation(() =>
                    router.push({
                      pathname: '/exercises/form',
                      params: initialName ? { initialName } : {},
                    }),
                  )
                }
                renderRightAccessory={(ex) => {
                  const count = exerciseCountById.get(ex.id) ?? 0;
                  const selected = count > 0;
                  return (
                    <View className="flex-row items-center gap-2 shrink-0">
                      {count > 1 && <Badge label={`${count}x`} variant="amber" />}
                      <View
                        className={`w-7 h-7 border items-center justify-center ${
                          selected
                            ? 'bg-amber border-amber-light'
                            : 'bg-surface-elevated border-border'
                        }`}
                      >
                        {selected && (
                          <Check
                            size={16}
                            color={COLORS.textOnAmber}
                            strokeWidth={3}
                          />
                        )}
                      </View>
                    </View>
                  );
                }}
                headerSlot={
                  <View className="pt-4 gap-3">
                    <SectionTitle
                      overline="ETAPA 2 DE 4"
                      title="Escolher exercícios"
                      subtitle="Toque para marcar ou desmarcar. Buscar ou trocar o filtro mantém os já marcados."
                    />

                    <View className="flex-row flex-wrap items-center justify-between gap-2">
                      <Badge
                        label={`${items.length} ${
                          items.length === 1 ? 'selecionado' : 'selecionados'
                        }`}
                        variant={items.length > 0 ? 'amber' : 'neutral'}
                      />

                      <Pressable
                        onPress={() =>
                          runNavigation(() => router.push('/exercises/form'))
                        }
                        accessibilityRole="button"
                        className="min-h-[44px] px-3 bg-surface-elevated border border-border flex-row items-center gap-1.5 active:opacity-80"
                      >
                        <Plus size={15} color={COLORS.amber} />
                        <Text className="font-display-semi text-[11px] tracking-[0.9px] text-text uppercase">
                          NOVO EXERCÍCIO
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                }
              />
            </View>
          )}

          {/* STEP 3: SETS & REST (RN-11, RN-12, RN-28, RN-62..65, RN-71..74) */}
          {step === 'sets' && (
            <ScrollView
              scrollEnabled={!isDraggingExercise}
              contentContainerStyle={{
                paddingHorizontal: 16,
                paddingTop: 16,
                paddingBottom: 28,
                gap: 14,
              }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <SectionTitle
                overline="ETAPA 3 DE 4"
                title="Séries e descanso"
                subtitle="Ajuste séries, aquecimento, carga, reps, tempo e descanso de cada exercício."
              />

              {repeatNotice && (
                <View className="bg-surface-elevated border border-amber px-3 py-2.5 flex-row items-center justify-between gap-2">
                  <Text className="font-sans text-[12px] leading-[17px] text-amber-light flex-1">
                    {repeatNotice}
                  </Text>
                  <Pressable
                    onPress={() => setRepeatNotice(null)}
                    accessibilityRole="button"
                    accessibilityLabel="Fechar aviso"
                    className="min-w-[32px] min-h-[32px] items-center justify-center"
                  >
                    <X size={15} color={COLORS.textSecondary} />
                  </Pressable>
                </View>
              )}

              {items.length === 0 ? (
                <EmptyState
                  cardTitle="SEM EXERCÍCIOS"
                  icon={<Dumbbell size={20} color={COLORS.amber} />}
                  title="Nenhum exercício no treino"
                  description="Volte para a seleção e escolha pelo menos 1 exercício para configurar as séries."
                  actionLabel="ESCOLHER EXERCÍCIOS"
                  onAction={() => handleStepChange('exercises')}
                />
              ) : (
                <>
                  <DraggableOrderList
                    items={items}
                    keyExtractor={keyExtractor}
                    onReorderChange={setItems}
                    onDraggingChange={setIsDraggingExercise}
                    gap={14}
                    renderItem={renderExerciseCard}
                  />

                  <Button
                    label="ADICIONAR MAIS EXERCÍCIOS"
                    variant="secondary"
                    icon={<Plus size={16} color={COLORS.text} />}
                    onPress={() => handleStepChange('exercises')}
                  />
                </>
              )}
            </ScrollView>
          )}

          {/* STEP 4: NAME & REVIEW (RN-22, RN-62, RN-75) */}
          {step === 'name' && (
            <ScrollView
              contentContainerStyle={{
                paddingHorizontal: 16,
                paddingTop: 16,
                paddingBottom: 28,
                gap: 16,
              }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <SectionTitle
                overline="ETAPA 4 DE 4"
                title="Nome do treino"
                subtitle="Revise os exercícios e dê um nome para salvar na sua sequência."
              />

              <FramedCard title="IDENTIFICAÇÃO" accent>
                <View className="gap-3">
                  <TextField
                    label="Nome do treino"
                    value={name}
                    onChangeText={(value) => {
                      setName(value);
                      if (validationErrors?.name) {
                        setValidationErrors((prev) =>
                          prev
                            ? rebuildValidationSummary({
                                ...prev,
                                name: undefined,
                              })
                            : null,
                        );
                      }
                    }}
                    placeholder="Ex: Peito e tríceps"
                    autoCapitalize="sentences"
                    error={validationErrors?.name}
                  />

                  <Text
                    className={`font-mono text-[11px] self-end ${
                      countNameChars(name) > WORKOUT_LIMITS.MAX_NAME_LENGTH
                        ? 'text-error'
                        : 'text-text-secondary'
                    }`}
                  >
                    {countNameChars(name)}/{WORKOUT_LIMITS.MAX_NAME_LENGTH}
                  </Text>

                  {visibleDuplicateName && (
                    <View className="bg-surface-elevated border border-amber px-3 py-2.5 flex-row items-center gap-2">
                      <AlertTriangle size={15} color={COLORS.amber} />
                      <Text className="font-sans text-[12px] leading-[17px] text-amber-light flex-1">
                        Já existe um treino com este nome: &quot;{visibleDuplicateName}&quot;. Você ainda pode salvar assim.
                      </Text>
                    </View>
                  )}
                </View>
              </FramedCard>

              {/* Validation summary if anything is missing (E4-15 / E4-20 / B-17) */}
              {validationErrors && validationErrors.summary.length > 0 && (
                <FramedCard title="FALTA CORRIGIR">
                  <View className="gap-3">
                    <View className="gap-1.5">
                      {validationErrors.summary.map((msg, idx) => (
                        <View
                          key={`${msg}-${idx}`}
                          className="flex-row items-start gap-2"
                        >
                          <AlertTriangle size={15} color={COLORS.error} />
                          <Text className="font-sans text-[13px] leading-[19px] text-error flex-1">
                            {msg}
                          </Text>
                        </View>
                      ))}
                    </View>

                    {validationErrors.exercises && (
                      <Button
                        label="ESCOLHER EXERCÍCIOS"
                        variant="secondary"
                        onPress={() => handleStepChange('exercises')}
                      />
                    )}

                    {hasItemErrors && (
                      <Button
                        label="REVISAR SÉRIES"
                        variant="secondary"
                        onPress={() => handleStepChange('sets')}
                      />
                    )}
                  </View>
                </FramedCard>
              )}

              {saveError && (
                <View className="bg-surface-elevated border border-error px-3 py-2.5">
                  <Text className="font-sans text-[13px] text-error">
                    {saveError}
                  </Text>
                </View>
              )}

              {/* Workout Summary */}
              <FramedCard
                title="RESUMO"
                rightLabel={`${items.length} ${
                  items.length === 1 ? 'EXERCÍCIO' : 'EXERCÍCIOS'
                }`}
              >
                {items.length === 0 ? (
                  <View className="gap-3">
                    <Text className="font-sans text-[13px] text-text-secondary">
                      Nenhum exercício adicionado ainda.
                    </Text>
                    <Button
                      label="ESCOLHER EXERCÍCIOS"
                      variant="secondary"
                      onPress={() => handleStepChange('exercises')}
                    />
                  </View>
                ) : (
                  <View>
                    {items.map((item, idx) => {
                      const ex = allExercisesById.get(item.exerciseId);
                      const labelInfo = appearanceCounts.get(item.clientId);
                      const workingCount = item.sets.filter(
                        (s) => s.setKind === 'working',
                      ).length;
                      const warmupCount = item.sets.length - workingCount;
                      const restParsed = parseRestSeconds(item.restSecondsText);
                      const restText = restParsed.ok
                        ? formatRestSeconds(restParsed.value)
                        : `${item.restSecondsText}s`;

                      const title =
                        labelInfo && labelInfo.totalOccurrences > 1
                          ? `${ex?.name ?? item.exerciseNameSnapshot} (${labelInfo.occurrenceIndex}ª)`
                          : ex?.name ?? item.exerciseNameSnapshot;

                      const subtitleParts = [
                        `${workingCount} ${
                          workingCount === 1 ? 'série válida' : 'séries válidas'
                        }`,
                      ];
                      if (warmupCount > 0) {
                        subtitleParts.push(`${warmupCount} aquec.`);
                      }
                      if (ex?.archived) {
                        subtitleParts.push('Oculto');
                      }

                      return (
                        <NumberedRow
                          key={item.clientId}
                          index={idx + 1}
                          title={title}
                          subtitle={subtitleParts.join(' · ')}
                          rightText={restText}
                          isLast={idx === items.length - 1}
                        />
                      );
                    })}
                  </View>
                )}
              </FramedCard>
            </ScrollView>
          )}

          {/* Sticky Bottom Navigation Bar */}
          <View className="px-4 py-3 border-t border-border bg-surface">
            {step === 'groups' && (
              <View className="gap-2">
                <Text className="font-mono text-[11px] text-text-secondary">
                  {selectedGroups.length > 0
                    ? `${selectedGroups.length} ${
                        selectedGroups.length === 1
                          ? 'grupo selecionado'
                          : 'grupos selecionados'
                      }`
                    : 'Nenhum grupo marcado (mostrará todos os exercícios)'}
                </Text>
                <Button
                  label="PRÓXIMO: EXERCÍCIOS"
                  variant="primary"
                  rightIcon={
                    <ArrowRight
                      size={17}
                      color={COLORS.textOnAmber}
                      strokeWidth={2.4}
                    />
                  }
                  onPress={() => handleStepChange('exercises')}
                />
              </View>
            )}

            {step === 'exercises' && (
              <View className="flex-row flex-wrap gap-2.5">
                <Button
                  label="GRUPOS"
                  variant="secondary"
                  style={{ flexShrink: 1, maxWidth: '100%' }}
                  onPress={() => handleStepChange('groups')}
                />
                <Button
                  label={`SÉRIES (${items.length})`}
                  variant="primary"
                  style={{
                    flexGrow: 1,
                    flexShrink: 1,
                    flexBasis: 'auto',
                    maxWidth: '100%',
                  }}
                  rightIcon={
                    <ArrowRight
                      size={17}
                      color={COLORS.textOnAmber}
                      strokeWidth={2.4}
                    />
                  }
                  onPress={() => handleStepChange('sets')}
                />
              </View>
            )}

            {step === 'sets' && (
              <View className="flex-row flex-wrap gap-2.5">
                <Button
                  label="EXERCÍCIOS"
                  variant="secondary"
                  style={{ flexShrink: 1, maxWidth: '100%' }}
                  onPress={() => handleStepChange('exercises')}
                />
                <Button
                  label="PRÓXIMO: NOME"
                  variant="primary"
                  style={{
                    flexGrow: 1,
                    flexShrink: 1,
                    flexBasis: 'auto',
                    maxWidth: '100%',
                  }}
                  rightIcon={
                    <ArrowRight
                      size={17}
                      color={COLORS.textOnAmber}
                      strokeWidth={2.4}
                    />
                  }
                  onPress={() => handleStepChange('name')}
                />
              </View>
            )}

            {step === 'name' && (
              <View className="flex-row flex-wrap gap-2.5">
                <Button
                  label="SÉRIES"
                  variant="secondary"
                  style={{ flexShrink: 1, maxWidth: '100%' }}
                  disabled={submitting}
                  onPress={() => handleStepChange('sets')}
                />
                <Button
                  label={
                    submitting
                      ? 'SALVANDO...'
                      : isEditing
                        ? 'SALVAR ALTERAÇÕES'
                        : 'SALVAR TREINO'
                  }
                  variant="primary"
                  style={{
                    flexGrow: 1,
                    flexShrink: 1,
                    flexBasis: 'auto',
                    maxWidth: '100%',
                  }}
                  disabled={submitting}
                  icon={
                    <Save
                      size={16}
                      color={COLORS.textOnAmber}
                      strokeWidth={2.4}
                    />
                  }
                  onPress={handleSave}
                />
              </View>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Exit Confirmation Modal (RN-61 / E4-14 / E4-34 / E4-49) */}
      <DialogModal
        visible={exitModalVisible}
        cardTitle="SAIR SEM SALVAR"
        title={isEditing ? 'Descartar alterações?' : 'Descartar treino?'}
        message={
          isEditing
            ? 'As alterações feitas nesta edição serão perdidas e o treino continuará como estava salvo.'
            : 'O treino que você estava montando será descartado e não ficará salvo.'
        }
        onDismiss={() => {
          pendingRepeatRef.current = null;
          setExitModalVisible(false);
        }}
        actions={[
          {
            label: 'CONTINUAR EDITANDO',
            variant: 'primary',
            onPress: () => {
              pendingRepeatRef.current = null;
              setExitModalVisible(false);
            },
          },
          {
            label: 'DESCARTAR',
            variant: 'danger',
            onPress: () => {
              handleConfirmDiscard().catch(() => {});
            },
          },
        ]}
      />

      {/* Deselect Confirmation Modal (RN-79 / E4-53 / E4-54) */}
      <DialogModal
        visible={Boolean(deselectConfirm)}
        cardTitle="REMOVER EXERCÍCIO"
        title={`Remover ${deselectConfirm?.exercise.name ?? 'exercício'}?`}
        message={
          deselectConfirm && deselectConfirm.count > 1
            ? `Este exercício aparece ${deselectConfirm.count} vezes neste treino. Remover vai apagar todas as aparições, séries e descanso dele.`
            : 'Este exercício já tem valores preenchidos nas séries. Remover vai apagar as séries e o descanso dele.'
        }
        onDismiss={() => setDeselectConfirm(null)}
        actions={[
          {
            label: 'CANCELAR',
            variant: 'secondary',
            onPress: () => setDeselectConfirm(null),
          },
          {
            label: 'REMOVER TUDO',
            variant: 'danger',
            onPress: handleConfirmDeselect,
          },
        ]}
      />
    </Screen>
  );
}
