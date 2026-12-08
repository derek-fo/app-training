import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Sparkles, TrendingUp } from 'lucide-react-native';
import { HeroWorkoutCard } from '@/components/home/HeroWorkoutCard';
import { WeekTimelineStrip } from '@/components/home/WeekTimelineStrip';
import { WorkoutScheduleRow } from '@/components/home/WorkoutScheduleRow';
import { HudBadge } from '@/components/ui/HudBadge';
import { HudButton } from '@/components/ui/HudButton';
import { HudCard } from '@/components/ui/HudCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import {
  MOCK_WORKOUTS,
  TIMELINE_DAYS,
  matchesFilter,
  type FilterTab,
} from '@/data/mockWorkouts';
import { useThemeColors } from '@/theme/useThemeColors';

const FILTER_OPTIONS: { id: FilterTab; label: string }[] = [
  { id: 'todos', label: 'TODOS' },
  { id: 'academia', label: 'ACADEMIA' },
  { id: 'hibrido', label: 'CROSSFIT · HYROX · FUNC.' },
];

type ScheduleTab = 'upcoming' | 'past';

export default function HomeScreen() {
  const { colors } = useThemeColors();
  const [selectedDayId, setSelectedDayId] = useState<string>('d-08');
  const [filter, setFilter] = useState<FilterTab>('todos');
  const [scheduleTab, setScheduleTab] = useState<ScheduleTab>('upcoming');

  const selectedDay = useMemo(
    () => TIMELINE_DAYS.find((d) => d.id === selectedDayId) ?? TIMELINE_DAYS[2],
    [selectedDayId],
  );

  const selectedWorkout = useMemo(
    () => MOCK_WORKOUTS.find((w) => w.dayId === selectedDayId) ?? null,
    [selectedDayId],
  );

  const upcomingWorkouts = useMemo(
    () =>
      MOCK_WORKOUTS.filter(
        (w) =>
          w.status === 'scheduled' &&
          w.dayId !== selectedDayId &&
          matchesFilter(w.modality, filter),
      ),
    [filter, selectedDayId],
  );

  const pastWorkouts = useMemo(
    () =>
      MOCK_WORKOUTS.filter(
        (w) =>
          w.status === 'completed' &&
          w.dayId !== selectedDayId &&
          matchesFilter(w.modality, filter),
      ),
    [filter, selectedDayId],
  );

  const visibleSchedule = scheduleTab === 'upcoming' ? upcomingWorkouts : pastWorkouts;

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-canvas">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28 }}
      >
        <View className="px-5 pt-3 gap-4 max-w-[560px] w-full self-center">
          {/* Clean Orion N5 Masthead */}
          <SectionHeader
            overline="Atleta · Nível 07"
            rightSlot={<ThemeToggle compact />}
            title="Olá, Lucas"
            subtitle="Academia + CrossFit / Hyrox"
            showLogo
            logoCode="N05"
          />

          {/* Compact Twin Orion N5 KPI Cards — Solid Sage + Solid Orange */}
          <View className="flex-row gap-3">
            <HudCard
              variant="sage"
              showStripes
              code="SEMANA"
              className="flex-1"
              bodyClassName="py-3"
            >
              <Text className="font-mono text-[10px] uppercase tracking-[1px] text-ink-on-fill/75">
                Meta Semanal
              </Text>
              <Text className="font-display text-[30px] leading-[34px] text-ink-on-fill tracking-tighter my-0.5">
                03/05
              </Text>
              <Text className="font-sans-medium text-[11px] text-ink-on-fill">
                18.4t volume • 06 PRs
              </Text>
            </HudCard>

            <HudCard
              variant="orange"
              showStripes
              code="STREAK"
              className="flex-1"
              bodyClassName="py-3"
            >
              <Text className="font-mono text-[10px] uppercase tracking-[1px] text-ink-on-fill/75">
                Sequência
              </Text>
              <Text className="font-display text-[30px] leading-[34px] text-ink-on-fill tracking-tighter my-0.5">
                12D
              </Text>
              <Text className="font-sans-medium text-[11px] text-ink-on-fill">
                +1.240 XP • 3 medalhas
              </Text>
            </HudCard>
          </View>

          {/* Interactive Past / Today / Future Timeline */}
          <WeekTimelineStrip
            days={TIMELINE_DAYS}
            selectedDayId={selectedDayId}
            onSelectDay={setSelectedDayId}
          />

          {/* Modality Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
          >
            {FILTER_OPTIONS.map((item) => {
              const active = filter === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setFilter(item.id)}
                  className={`px-3 py-1.5 rounded-xs border ${
                    active
                      ? 'bg-sage-fill border-sage-fill-bright'
                      : 'bg-surface border-hairline'
                  }`}
                >
                  <Text
                    className={`font-mono-bold text-[10px] tracking-[1.1px] uppercase ${
                      active ? 'text-ink-on-fill' : 'text-ink-secondary'
                    }`}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Featured Workout for Selected Day */}
          {selectedWorkout ? (
            <HeroWorkoutCard
              workout={selectedWorkout}
              onStartPress={() => router.push('/(tabs)/start')}
            />
          ) : (
            <HudCard
              variant="sage"
              code={`DIA.${selectedDay.dateCode}`}
              label="RECUPERAÇÃO PROGRAMADA"
              showStripes
              rightSlot={<HudBadge label="DESCANSO" tone="dark" dot />}
            >
              <View className="gap-3">
                <View className="flex-row items-center gap-2">
                  <Sparkles size={18} color={colors.inkOnFill} />
                  <Text className="font-display text-[20px] text-ink-on-fill uppercase">
                    DIA DE RECUPERAÇÃO
                  </Text>
                </View>
                <Text className="font-sans text-[13px] leading-[18px] text-ink-on-fill/85">
                  Nenhum treino agendado para {selectedDay.weekday} {selectedDay.dateCode}.
                  Use o dia para mobilidade ou adicione um treino extra livre.
                </Text>
                <HudButton
                  label="ADICIONAR TREINO EXTRA"
                  rightCode="+ NEW"
                  variant="primary"
                  icon={<Plus size={15} color={colors.inkOnFill} />}
                  onPress={() => router.push('/(tabs)/workouts')}
                />
              </View>
            </HudCard>
          )}

          {/* Quick Actions */}
          <View className="flex-row gap-2.5">
            <HudButton
              label="NOVO TREINO"
              sublabel="2 de 4 no Free"
              variant="secondary"
              icon={<Plus size={15} color={colors.signal} />}
              className="flex-1"
              onPress={() => router.push('/(tabs)/workouts')}
            />
            <HudButton
              label="PROGRESSO"
              sublabel="Métricas & PRs"
              variant="sage"
              icon={<TrendingUp size={15} color={colors.inkOnFill} />}
              className="flex-1"
              onPress={() => router.push('/(tabs)/profile')}
            />
          </View>

          {/* Unified Schedule Toggle: Próximos (Futuro) | Concluídos (Passado) */}
          <View className="gap-3 pt-1">
            <View className="flex-row gap-2">
              <Pressable
                onPress={() => setScheduleTab('upcoming')}
                className="flex-1"
              >
                <View className="flex-row items-center justify-between mb-1.5">
                  <Text
                    className={`font-mono-bold text-[10px] uppercase tracking-[1.2px] ${
                      scheduleTab === 'upcoming' ? 'text-signal-text' : 'text-ink-muted'
                    }`}
                  >
                    PRÓXIMOS ({upcomingWorkouts.length})
                  </Text>
                  {scheduleTab === 'upcoming' && (
                    <View className="w-1.5 h-1.5 rounded-full bg-signal" />
                  )}
                </View>
                <View
                  className={`h-1 w-full ${
                    scheduleTab === 'upcoming' ? 'bg-signal' : 'bg-hairline'
                  }`}
                />
              </Pressable>

              <Pressable
                onPress={() => setScheduleTab('past')}
                className="flex-1"
              >
                <View className="flex-row items-center justify-between mb-1.5">
                  <Text
                    className={`font-mono-bold text-[10px] uppercase tracking-[1.2px] ${
                      scheduleTab === 'past' ? 'text-sage' : 'text-ink-muted'
                    }`}
                  >
                    CONCLUÍDOS ({pastWorkouts.length})
                  </Text>
                  {scheduleTab === 'past' && (
                    <View className="w-1.5 h-1.5 rounded-full bg-sage-fill" />
                  )}
                </View>
                <View
                  className={`h-1 w-full ${
                    scheduleTab === 'past' ? 'bg-sage-fill' : 'bg-hairline'
                  }`}
                />
              </Pressable>
            </View>

            {visibleSchedule.length > 0 ? (
              <View className="gap-2">
                {visibleSchedule.map((workout) => (
                  <WorkoutScheduleRow
                    key={workout.id}
                    workout={workout}
                    onPress={() => setSelectedDayId(workout.dayId)}
                  />
                ))}
              </View>
            ) : (
              <View className="bg-surface border border-hairline rounded-xs p-4">
                <Text className="font-mono text-[11px] text-ink-muted">
                  NENHUM TREINO NESTE FILTRO.
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
