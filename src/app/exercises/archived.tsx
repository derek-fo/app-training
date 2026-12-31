import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Archive, ArrowLeft, RotateCcw } from 'lucide-react-native';
import { ExerciseImage } from '@/components/exercises/ExerciseImage';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Screen,
  SectionTitle,
} from '@/components/ui';
import { exerciseRepository } from '@/db/repositories';
import type { ExerciseRecord } from '@/db/types';
import { ARM_SUBGROUP_LABEL, MUSCLE_GROUP_LABEL } from '@/features/exercises/labels';
import { COLORS } from '@/theme/tokens';

export default function ArchivedExercisesScreen() {
  const [items, setItems] = useState<ExerciseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const loadArchived = useCallback(async () => {
    try {
      const list = await exerciseRepository.list({ onlyArchived: true });
      setItems(list);
      setLoadError(null);
    } catch {
      setLoadError('Não foi possível carregar os exercícios ocultos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadArchived();
    }, [loadArchived]),
  );

  const handleRestore = async (id: string) => {
    if (restoringId) return;
    setRestoringId(id);
    setActionError(null);
    try {
      await exerciseRepository.restore(id);
      await loadArchived();
    } catch {
      setActionError('Não foi possível restaurar o exercício. Tente novamente.');
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View className="flex-1 max-w-[560px] w-full self-center">
        <View className="px-5 pt-2 pb-2 flex-row items-center border-b border-border">
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/exercises'))}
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
            <SectionTitle title="Ocultos e arquivados" />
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
            keyExtractor={(item) => item.id}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 16,
              paddingBottom: 32,
              flexGrow: 1,
              gap: 12,
            }}
            ListHeaderComponent={
              <View className="pb-2 gap-3">
                <SectionTitle
                  title="Ocultos e arquivados"
                  subtitle="Restaure exercícios do catálogo ou próprios para voltarem à lista."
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
            renderItem={({ item }) => {
              const groupLabel =
                item.muscleGroup === 'braco' && item.muscleSubgroup
                  ? `${MUSCLE_GROUP_LABEL.braco} · ${ARM_SUBGROUP_LABEL[item.muscleSubgroup]}`
                  : MUSCLE_GROUP_LABEL[item.muscleGroup];

              return (
                <Card bodyClassName="p-3.5">
                  <View className="gap-3">
                    <View className="flex-row items-center gap-3">
                      <ExerciseImage
                        relativePath={item.imageUri}
                        muscleGroup={item.muscleGroup}
                        size={52}
                      />
                      <View className="flex-1 min-w-0 gap-1">
                        <Text className="font-sans-semi text-[15px] text-text">
                          {item.name}
                        </Text>
                        <View className="flex-row flex-wrap items-center gap-2">
                          <Text className="font-sans text-[12px] text-text-secondary">
                            {groupLabel}
                          </Text>
                          <Badge label={item.isCustom ? 'Próprio' : 'Catálogo'} />
                        </View>
                      </View>
                    </View>

                    <Button
                      label={restoringId === item.id ? 'RESTAURANDO...' : 'RESTAURAR'}
                      variant="secondary"
                      disabled={restoringId === item.id}
                      icon={<RotateCcw size={15} color={COLORS.text} />}
                      onPress={() => handleRestore(item.id)}
                    />
                  </View>
                </Card>
              );
            }}
            ListEmptyComponent={
              <View className="pt-2">
                <EmptyState
                  cardTitle="NADA OCULTO"
                  icon={<Archive size={20} color={COLORS.amber} />}
                  title="Nenhum exercício oculto"
                  description="Exercícios ocultados do catálogo ou exercícios próprios arquivados aparecerão aqui."
                />
              </View>
            }
          />
        )}
      </View>
    </Screen>
  );
}
