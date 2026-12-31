import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Archive, ArrowLeft, Plus } from 'lucide-react-native';
import { ExerciseList } from '@/components/exercises/ExerciseList';
import { Button, ErrorState, Screen, SectionTitle } from '@/components/ui';
import { exerciseRepository } from '@/db/repositories';
import type { ExerciseRecord } from '@/db/types';
import { startExerciseImageSync } from '@/features/exercises/imageCache';
import { useNavigationLock } from '@/hooks/useNavigationLock';
import { COLORS } from '@/theme/tokens';

export default function ExercisesScreen() {
  const { runNavigation } = useNavigationLock();
  const [exercises, setExercises] = useState<ExerciseRecord[]>([]);
  const [archivedCount, setArchivedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [activeList, archivedList] = await Promise.all([
        exerciseRepository.list(),
        exerciseRepository.list({ onlyArchived: true }),
      ]);
      setExercises(activeList);
      setArchivedCount(archivedList.length);
      setLoadError(null);
    } catch {
      setLoadError('Não foi possível carregar a lista de exercícios.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
      startExerciseImageSync({ resetBackoff: true });
    }, [loadData]),
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/workouts');
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View className="flex-1 max-w-[560px] w-full self-center">
        {/* Top Bar */}
        <View className="px-5 pt-2 pb-2 flex-row flex-wrap items-center justify-between gap-x-2 border-b border-border">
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

          <Pressable
            onPress={() =>
              runNavigation(() => router.push('/exercises/archived'))
            }
            accessibilityRole="button"
            className="min-h-[48px] flex-row items-center gap-2 pl-3 active:opacity-70"
          >
            <Archive size={16} color={COLORS.textSecondary} />
            <Text className="font-display-semi text-[12px] tracking-[1px] text-text-secondary uppercase">
              OCULTOS{archivedCount > 0 ? ` (${archivedCount})` : ''}
            </Text>
          </Pressable>
        </View>

        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={COLORS.amber} />
          </View>
        ) : loadError ? (
          <View className="px-4 pt-4 gap-4">
            <SectionTitle title="Exercícios" />
            <ErrorState
              message={loadError}
              onRetry={() => {
                setLoading(true);
                setLoadError(null);
                loadData();
              }}
            />
          </View>
        ) : (
          <ExerciseList
            exercises={exercises}
            onPressExercise={(item) =>
              runNavigation(() =>
                router.push({ pathname: '/exercises/[id]', params: { id: item.id } }),
              )
            }
            onCreateExercise={(initialName) =>
              runNavigation(() =>
                router.push({
                  pathname: '/exercises/form',
                  params: initialName ? { initialName } : {},
                }),
              )
            }
            headerSlot={
              <View className="pt-4 gap-3.5">
                <SectionTitle
                  overline={`${exercises.length} DISPONÍVEIS`}
                  title="Exercícios"
                  subtitle="Catálogo local e exercícios próprios."
                />

                <Button
                  label="NOVO EXERCÍCIO"
                  variant="primary"
                  icon={<Plus size={17} color={COLORS.textOnAmber} strokeWidth={2.4} />}
                  onPress={() =>
                    runNavigation(() => router.push('/exercises/form'))
                  }
                />
              </View>
            }
          />
        )}
      </View>
    </Screen>
  );
}
