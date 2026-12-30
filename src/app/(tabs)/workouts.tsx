import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { ArrowRight, Dumbbell } from 'lucide-react-native';
import {
  Button,
  ErrorState,
  FadeSlideIn,
  FramedCard,
  MetricGrid,
  Screen,
  SectionTitle,
} from '@/components/ui';
import { exerciseRepository, routineRepository } from '@/db/repositories';
import { COLORS } from '@/theme/tokens';

interface WorkoutsSummary {
  activeExercises: number;
  customExercises: number;
  routinesCount: number;
}

export default function WorkoutsScreen() {
  const [loadError, setLoadError] = useState<string | null>(null);
  const [summary, setSummary] = useState<WorkoutsSummary>({
    activeExercises: 0,
    customExercises: 0,
    routinesCount: 0,
  });

  const loadData = useCallback(async () => {
    try {
      const [exercises, routines] = await Promise.all([
        exerciseRepository.list(),
        routineRepository.list(),
      ]);

      setSummary({
        activeExercises: exercises.length,
        customExercises: exercises.filter((item) => item.isCustom).length,
        routinesCount: routines.length,
      });
      setLoadError(null);
    } catch {
      setLoadError('Não foi possível carregar exercícios e rotinas.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-4 gap-4 max-w-[560px] w-full self-center">
          <FadeSlideIn delay={0}>
            <SectionTitle overline="BIBLIOTECA E FICHAS" title="Treinos" />
          </FadeSlideIn>

          {loadError ? (
            <ErrorState
              message={loadError}
              onRetry={() => {
                setLoadError(null);
                loadData();
              }}
            />
          ) : (
            <>
              {/* Highlight Solid Amber Block: Exercises Catalog */}
          <FadeSlideIn delay={50}>
            <Pressable
              onPress={() => router.push('/exercises')}
              accessibilityRole="button"
              className="active:opacity-90"
            >
              <FramedCard
                variant="amber"
                title="EXERCÍCIOS"
                rightLabel="CATÁLOGO"
                showChevrons
              >
                <View className="gap-4">
                  <View className="flex-row items-end justify-between gap-3">
                    <View className="flex-1">
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        className="font-display text-[40px] leading-[44px] text-text-on-amber"
                      >
                        {summary.activeExercises}
                      </Text>
                      <Text className="font-sans-medium text-[13px] leading-[18px] text-text-on-amber/85 mt-1">
                        {summary.activeExercises === 1
                          ? 'exercício disponível'
                          : 'exercícios disponíveis'}
                        {summary.customExercises > 0
                          ? ` (${summary.customExercises} próprio${summary.customExercises > 1 ? 's' : ''})`
                          : ''}
                      </Text>
                    </View>

                    <View className="w-12 h-12 bg-bg items-center justify-center border border-text-on-amber/30">
                      <ArrowRight size={20} color={COLORS.amber} strokeWidth={2.4} />
                    </View>
                  </View>

                  <View className="pt-2.5 border-t border-text-on-amber/20 flex-row items-center justify-between">
                    <Text className="font-display-semi text-[11px] tracking-[1.2px] text-text-on-amber uppercase">
                      VER CATÁLOGO, FILTROS E EXERCÍCIOS PRÓPRIOS
                    </Text>
                  </View>
                </View>
              </FramedCard>
            </Pressable>
          </FadeSlideIn>

          {/* Routines Area */}
          <FadeSlideIn delay={100}>
            <FramedCard
              title="ROTINAS"
              rightLabel={`${summary.routinesCount} ATIVAS`}
              accent
            >
              <View className="gap-4">
                <View className="flex-row items-start gap-3">
                  <View className="w-11 h-11 bg-surface-elevated border border-border items-center justify-center shrink-0">
                    <Dumbbell size={20} color={COLORS.amber} />
                  </View>
                  <View className="flex-1 gap-1">
                    <Text className="font-display text-[20px] leading-[24px] text-text">
                      {summary.routinesCount > 0
                        ? `${summary.routinesCount} rotina(s) cadastrada(s)`
                        : 'Nenhuma rotina cadastrada'}
                    </Text>
                    <Text className="font-sans text-[13px] leading-[19px] text-text-secondary">
                      Suas fichas de musculação e a sequência do ciclo serão gerenciadas aqui nas
                      próximas etapas.
                    </Text>
                  </View>
                </View>

                <MetricGrid
                  items={[
                    { label: 'ROTINAS', value: String(summary.routinesCount) },
                    { label: 'EXERCÍCIOS', value: String(summary.activeExercises), accent: true },
                  ]}
                />

                <Button
                  label="GERENCIAR EXERCÍCIOS"
                  variant="secondary"
                  rightIcon={<ArrowRight size={17} color={COLORS.text} />}
                  onPress={() => router.push('/exercises')}
                />
              </View>
            </FramedCard>
          </FadeSlideIn>
            </>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
