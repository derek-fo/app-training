import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Dumbbell,
  Edit3,
  EyeOff,
  RotateCcw,
  Trash2,
} from 'lucide-react-native';
import { ExerciseImage } from '@/components/exercises/ExerciseImage';
import {
  Badge,
  Button,
  ErrorState,
  FadeSlideIn,
  FramedCard,
  MetricGrid,
  Screen,
  SectionTitle,
} from '@/components/ui';
import { exerciseRepository } from '@/db/repositories';
import type { ExerciseRecord } from '@/db/types';
import {
  ARM_SUBGROUP_LABEL,
  EXERCISE_TYPE_LABEL,
  MUSCLE_GROUP_LABEL,
} from '@/features/exercises/labels';
import { useNavigationLock } from '@/hooks/useNavigationLock';
import { COLORS } from '@/theme/tokens';

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { runNavigation } = useNavigationLock();
  const [exercise, setExercise] = useState<ExerciseRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [photoStage, setPhotoStage] = useState<'start' | 'end'>('start');
  const busyRef = useRef(false);

  const loadExercise = useCallback(async () => {
    if (!id) {
      setLoading(false);
      return;
    }
    try {
      const found = await exerciseRepository.getById(id);
      setExercise(found);
      setLoadError(null);
    } catch {
      setLoadError('Não foi possível carregar os dados do exercício.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadExercise();
    }, [loadExercise]),
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/exercises');
    }
  };

  const handleHideCatalog = async () => {
    if (!exercise || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setActionError(null);
    try {
      await exerciseRepository.hideCatalogExercise(exercise.id);
      // Keep locked while navigating back to prevent double back navigation
      handleBack();
    } catch {
      busyRef.current = false;
      setBusy(false);
      setActionError('Não foi possível ocultar o exercício. Tente novamente.');
    }
  };

  const handleRestore = async () => {
    if (!exercise || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setActionError(null);
    try {
      await exerciseRepository.restore(exercise.id);
      await loadExercise();
    } catch {
      setActionError('Não foi possível restaurar o exercício. Tente novamente.');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const performDeleteOrArchive = async () => {
    if (!exercise || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setActionError(null);
    try {
      await exerciseRepository.archiveOrDelete(exercise.id);
      // Keep locked while navigating back to prevent double back navigation
      handleBack();
    } catch {
      busyRef.current = false;
      setBusy(false);
      setActionError('Não foi possível excluir o exercício. Tente novamente.');
    }
  };

  const handleDeletePress = async () => {
    if (!exercise || busyRef.current) return;
    setActionError(null);
    let used = false;
    try {
      used = await exerciseRepository.isUsed(exercise.id);
    } catch {
      setActionError('Não foi possível verificar o exercício agora. Tente novamente.');
      return;
    }
    const title = used ? 'Arquivar exercício?' : 'Excluir exercício?';
    const message = used
      ? 'Este exercício já foi usado e será arquivado para preservar seu histórico. Você poderá restaurá-lo depois.'
      : 'Este exercício nunca foi usado e será apagado definitivamente.';

    if (Platform.OS === 'web') {
      const ok = typeof window !== 'undefined' ? window.confirm(`${title}\n\n${message}`) : true;
      if (ok) {
        await performDeleteOrArchive();
      }
      return;
    }

    Alert.alert(title, message, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: used ? 'Arquivar' : 'Excluir',
        style: 'destructive',
        onPress: () => {
          performDeleteOrArchive().catch(() => {});
        },
      },
    ]);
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
              loadExercise();
            }}
          />
        </View>
      </Screen>
    );
  }

  if (!exercise) {
    return (
      <Screen edges={['top', 'bottom']}>
        <View className="px-5 pt-4 gap-4 max-w-[560px] w-full self-center">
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
            Exercício não encontrado.
          </Text>
        </View>
      </Screen>
    );
  }

  const groupLabel =
    exercise.muscleGroup === 'braco' && exercise.muscleSubgroup
      ? `${MUSCLE_GROUP_LABEL.braco} — ${ARM_SUBGROUP_LABEL[exercise.muscleSubgroup]}`
      : MUSCLE_GROUP_LABEL[exercise.muscleGroup];

  return (
    <Screen edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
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
                exercise.archived
                  ? 'Oculto'
                  : exercise.isCustom
                    ? 'Próprio'
                    : 'Catálogo'
              }
              variant={
                exercise.archived
                  ? 'error'
                  : exercise.isCustom
                    ? 'bone'
                    : 'amber'
              }
            />
          </View>

          <FadeSlideIn delay={0}>
            <SectionTitle overline={groupLabel} title={exercise.name} />
          </FadeSlideIn>

          {/* Large Hero Photo at Top + Start/End Movement Switcher */}
          <FadeSlideIn delay={40}>
            <FramedCard
              title="MOVIMENTO"
              rightLabel={photoStage === 'start' ? 'INÍCIO' : 'FIM'}
              accent
              bodyClassName="p-3"
            >
              <View className="gap-3">
                <ExerciseImage
                  relativePath={
                    photoStage === 'start'
                      ? exercise.imageUri
                      : exercise.imageEndUri
                  }
                  muscleGroup={exercise.muscleGroup}
                  fullWidth
                  height={220}
                />

                <View className="flex-row flex-wrap gap-2">
                  <Pressable
                    onPress={() => setPhotoStage('start')}
                    accessibilityRole="button"
                    accessibilityState={{ selected: photoStage === 'start' }}
                    style={{
                      flexGrow: 1,
                      flexShrink: 1,
                      flexBasis: 'auto',
                      maxWidth: '100%',
                    }}
                    className={`min-h-[48px] px-3 py-1.5 items-center justify-center border active:opacity-80 ${
                      photoStage === 'start'
                        ? 'bg-amber border-amber-light'
                        : 'bg-surface-elevated border-border'
                    }`}
                  >
                    <Text
                      className={`font-display text-[12px] tracking-[1.2px] uppercase text-center ${
                        photoStage === 'start' ? 'text-text-on-amber' : 'text-text'
                      }`}
                    >
                      01 · INÍCIO
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => setPhotoStage('end')}
                    accessibilityRole="button"
                    accessibilityState={{ selected: photoStage === 'end' }}
                    style={{
                      flexGrow: 1,
                      flexShrink: 1,
                      flexBasis: 'auto',
                      maxWidth: '100%',
                    }}
                    className={`min-h-[48px] px-3 py-1.5 items-center justify-center border active:opacity-80 ${
                      photoStage === 'end'
                        ? 'bg-amber border-amber-light'
                        : 'bg-surface-elevated border-border'
                    }`}
                  >
                    <Text
                      className={`font-display text-[12px] tracking-[1.2px] uppercase text-center ${
                        photoStage === 'end' ? 'text-text-on-amber' : 'text-text'
                      }`}
                    >
                      02 · FIM
                    </Text>
                  </Pressable>
                </View>
              </View>
            </FramedCard>
          </FadeSlideIn>

          {/* Dumbbell weight notice (Solid Amber) */}
          {exercise.weightPerDumbbell && (
            <FadeSlideIn delay={80}>
              <FramedCard
                variant="amber"
                title="PESO POR HALTER"
                showChevrons
                bodyClassName="py-3.5 px-4"
              >
                <View className="flex-row items-center gap-3">
                  <Dumbbell size={20} color={COLORS.textOnAmber} />
                  <Text className="font-display-semi text-[14px] text-text-on-amber flex-1">
                    Registre o peso de cada halter
                  </Text>
                </View>
              </FramedCard>
            </FadeSlideIn>
          )}

          {/* Exercise Info in Grid */}
          <FadeSlideIn delay={110}>
            <FramedCard
              title="INFORMAÇÕES"
              rightLabel={exercise.isCustom ? 'PRÓPRIO' : 'CATÁLOGO'}
            >
              <View className="gap-3">
                <MetricGrid
                  items={[
                    { label: 'GRUPO', value: groupLabel, accent: true },
                    {
                      label: 'EQUIPAMENTO',
                      value: exercise.equipment || 'Livre',
                    },
                  ]}
                />

                <MetricGrid
                  items={[
                    {
                      label: 'TIPO',
                      value: EXERCISE_TYPE_LABEL[exercise.exerciseType],
                    },
                    {
                      label: 'CARGA',
                      value: exercise.weightPerDumbbell
                        ? 'Por halter'
                        : 'Total / padrão',
                    },
                  ]}
                />
              </View>
            </FramedCard>
          </FadeSlideIn>

          {/* Actions */}
          <View className="gap-3 pt-1">
            {actionError && (
              <View className="bg-surface-elevated border border-error px-3 py-2.5">
                <Text className="font-sans text-[13px] text-error">
                  {actionError}
                </Text>
              </View>
            )}
            {exercise.archived ? (
              <Button
                label={busy ? 'RESTAURANDO...' : 'RESTAURAR EXERCÍCIO'}
                variant="primary"
                disabled={busy}
                icon={<RotateCcw size={16} color={COLORS.textOnAmber} />}
                onPress={handleRestore}
              />
            ) : exercise.isCustom ? (
              <>
                <Button
                  label="EDITAR EXERCÍCIO"
                  variant="secondary"
                  disabled={busy}
                  icon={<Edit3 size={16} color={COLORS.text} />}
                  onPress={() =>
                    runNavigation(() =>
                      router.push({
                        pathname: '/exercises/form',
                        params: { id: exercise.id },
                      }),
                    )
                  }
                />
                <Button
                  label={busy ? 'PROCESSANDO...' : 'EXCLUIR EXERCÍCIO'}
                  variant="danger"
                  disabled={busy}
                  icon={<Trash2 size={16} color={COLORS.error} />}
                  onPress={handleDeletePress}
                />
              </>
            ) : (
              <Button
                label={busy ? 'OCULTANDO...' : 'OCULTAR DO CATÁLOGO'}
                variant="secondary"
                disabled={busy}
                icon={<EyeOff size={16} color={COLORS.text} />}
                onPress={handleHideCatalog}
              />
            )}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}
