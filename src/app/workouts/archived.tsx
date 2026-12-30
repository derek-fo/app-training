import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Archive, ArrowLeft, ChevronRight, RotateCcw } from 'lucide-react-native';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Screen,
  SectionTitle,
} from '@/components/ui';
import { routineRepository } from '@/db/repositories';
import { MUSCLE_GROUP_LABEL } from '@/features/exercises/labels';
import type { RoutineSummary } from '@/features/workouts/types';
import { useNavigationLock } from '@/hooks/useNavigationLock';
import { COLORS } from '@/theme/tokens';

export default function ArchivedWorkoutsScreen() {
  const [items, setItems] = useState<RoutineSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const restoringRef = useRef(false);
  const { runNavigation } = useNavigationLock();

  const loadArchived = useCallback(async () => {
    try {
      const list = await routineRepository.listSummaries({ onlyArchived: true });
      setItems(list);
      setLoadError(null);
    } catch {
      setLoadError('Não foi possível carregar os treinos arquivados.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadArchived();
    }, [loadArchived]),
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/workouts');
    }
  };

  const handleRestore = async (routineId: string) => {
    if (restoringRef.current) return;
    restoringRef.current = true;
    setRestoringId(routineId);
    setActionError(null);
    try {
      await routineRepository.restore(routineId);
      await loadArchived();
    } catch {
      setActionError('Não foi possível restaurar o treino. Tente novamente.');
    } finally {
      restoringRef.current = false;
      setRestoringId(null);
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View className="flex-1 max-w-[560px] w-full self-center">
        {/* Top Bar */}
        <View className="px-4 pt-2 pb-2 flex-row items-center border-b border-border">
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
        </View>

        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={COLORS.amber} />
          </View>
        ) : loadError ? (
          <View className="px-4 pt-4 gap-4">
            <SectionTitle title="Treinos arquivados" />
            <ErrorState
              message={loadError}
              onRetry={() => {
                setLoading(true);
                setLoadError(null);
                loadArchived();
              }}
            />
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.routine.id}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingTop: 16,
              paddingBottom: 32,
              flexGrow: 1,
              gap: 12,
            }}
            ListHeaderComponent={
              <View className="pb-2 gap-3">
                <SectionTitle
                  overline="ARQUIVO"
                  title="Treinos arquivados"
                  subtitle="Ao restaurar, o treino volta no fim da sua sequência ativa com todos os exercícios e séries."
                />
                {actionError && (
                  <View className="bg-surface-elevated border border-error px-3 py-2.5">
                    <Text className="font-sans text-[13px] text-error">
                      {actionError}
                    </Text>
                  </View>
                )}
              </View>
            }
            renderItem={({ item }) => (
              <Card bodyClassName="p-3.5">
                <View className="gap-3">
                  <Pressable
                    onPress={() =>
                      runNavigation(() =>
                        router.push({
                          pathname: '/workouts/[id]',
                          params: { id: item.routine.id },
                        }),
                      )
                    }
                    accessibilityRole="button"
                    className="flex-row items-center justify-between gap-2 active:opacity-80"
                  >
                    <View className="flex-1 min-w-0 gap-1">
                      <Text
                        numberOfLines={2}
                        className="font-display text-[17px] leading-[22px] text-text"
                      >
                        {item.routine.name}
                      </Text>

                      <Text className="font-mono text-[11px] text-text-secondary">
                        {item.exerciseCount}{' '}
                        {item.exerciseCount === 1 ? 'exercício' : 'exercícios'}{' '}
                        · {item.workingSetsCount}{' '}
                        {item.workingSetsCount === 1
                          ? 'série válida'
                          : 'séries válidas'}
                      </Text>

                      {item.muscleGroups.length > 0 && (
                        <View className="flex-row flex-wrap gap-1.5 pt-0.5">
                          {item.muscleGroups.map((group) => (
                            <Badge
                              key={group}
                              label={MUSCLE_GROUP_LABEL[group]}
                              variant="neutral"
                            />
                          ))}
                        </View>
                      )}
                    </View>

                    <ChevronRight size={18} color={COLORS.amber} />
                  </Pressable>

                  <Button
                    label={
                      restoringId === item.routine.id
                        ? 'RESTAURANDO...'
                        : 'RESTAURAR TREINO'
                    }
                    variant="secondary"
                    disabled={restoringId === item.routine.id}
                    icon={<RotateCcw size={15} color={COLORS.text} />}
                    onPress={() => handleRestore(item.routine.id)}
                  />
                </View>
              </Card>
            )}
            ListEmptyComponent={
              <View className="pt-2">
                <EmptyState
                  cardTitle="NADA ARQUIVADO"
                  icon={<Archive size={20} color={COLORS.amber} />}
                  title="Nenhum treino arquivado"
                  description="Treinos que você arquivar aparecerão aqui e poderão ser restaurados depois."
                />
              </View>
            }
          />
        )}
      </View>
    </Screen>
  );
}
