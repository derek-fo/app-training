import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { ArrowRight, Check } from 'lucide-react-native';
import {
  Button,
  FadeSlideIn,
  FramedCard,
  MetricGrid,
  Screen,
  SectionTitle,
} from '@/components/ui';
import { useSession } from '@/context/SessionContext';
import {
  routineRepository,
  sessionRepository,
  weeklyGoalRepository,
} from '@/db/repositories';
import { getLocalWeekStart } from '@/db/utils';
import { COLORS } from '@/theme/tokens';

const WEEKDAY_LABELS = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'] as const;

const MONTH_SHORT = [
  'JAN',
  'FEV',
  'MAR',
  'ABR',
  'MAI',
  'JUN',
  'JUL',
  'AGO',
  'SET',
  'OUT',
  'NOV',
  'DEZ',
] as const;

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildCurrentWeekDays() {
  const now = new Date();
  const todayKey = toLocalDateKey(now);
  const weekStartStr = getLocalWeekStart(now);
  const [y, m, d] = weekStartStr.split('-').map(Number);
  const monday = new Date(y, m - 1, d);

  return WEEKDAY_LABELS.map((label, index) => {
    const current = new Date(monday);
    current.setDate(monday.getDate() + index);
    const key = toLocalDateKey(current);
    return {
      key,
      label,
      dayNumber: current.getDate(),
      isToday: key === todayKey,
    };
  });
}

interface HomeStats {
  weekWorkouts: number;
  totalWorkouts: number;
  weeklyGoal: number | null;
  routinesCount: number;
  completedDayKeys: string[];
}

export default function HomeScreen() {
  const { user } = useSession();
  const [stats, setStats] = useState<HomeStats>({
    weekWorkouts: 0,
    totalWorkouts: 0,
    weeklyGoal: null,
    routinesCount: 0,
    completedDayKeys: [],
  });

  const weekDays = useMemo(() => buildCurrentWeekDays(), []);
  const monthLabel = useMemo(() => {
    const now = new Date();
    return `${MONTH_SHORT[now.getMonth()]} ${now.getFullYear()}`;
  }, []);

  const firstName = useMemo(() => {
    const trimmed = user?.name?.trim() ?? '';
    return trimmed ? trimmed.split(/\s+/)[0] : '';
  }, [user?.name]);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const load = async () => {
        const weekStart = getLocalWeekStart();
        const [sessions, goal, routines] = await Promise.all([
          sessionRepository.listCompleted(500),
          weeklyGoalRepository.getGoalEffectiveForWeek(weekStart),
          routineRepository.list(),
        ]);

        if (!active) return;

        const weekKeys = new Set(weekDays.map((day) => day.key));
        const completedInWeek = new Set<string>();
        let weekCount = 0;

        for (const session of sessions) {
          const localKey = toLocalDateKey(new Date(session.startedAt));
          if (weekKeys.has(localKey)) {
            weekCount += 1;
            completedInWeek.add(localKey);
          }
        }

        setStats({
          weekWorkouts: weekCount,
          totalWorkouts: sessions.length,
          weeklyGoal: goal?.targetDays ?? null,
          routinesCount: routines.length,
          completedDayKeys: Array.from(completedInWeek),
        });
      };

      load().catch(() => {});
      return () => {
        active = false;
      };
    }, [weekDays]),
  );

  const completedSet = useMemo(
    () => new Set(stats.completedDayKeys),
    [stats.completedDayKeys],
  );

  const weekDisplay =
    stats.weeklyGoal !== null
      ? `${stats.weekWorkouts}/${stats.weeklyGoal}`
      : String(stats.weekWorkouts);

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-4 gap-4 max-w-[560px] w-full self-center">
          {/* Greeting */}
          <FadeSlideIn delay={0}>
            <SectionTitle
              overline="RESUMO DE TREINO"
              title={firstName ? `Olá, ${firstName}` : 'Olá'}
            />
          </FadeSlideIn>

          {/* Two Solid KPI Blocks Side by Side: Bone + Amber */}
          <FadeSlideIn delay={50}>
            <View className="flex-row gap-3">
              <FramedCard
                variant="bone"
                title="SEMANA"
                className="flex-1"
                bodyClassName="py-3.5 px-3.5"
              >
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  className="font-display text-[38px] leading-[42px] text-text-on-bone"
                >
                  {weekDisplay}
                </Text>
                <Text className="font-sans-medium text-[12px] leading-[16px] text-text-on-bone/80 mt-1">
                  {stats.weeklyGoal !== null
                    ? 'meta semanal'
                    : stats.weekWorkouts === 1
                      ? 'treino na semana'
                      : 'treinos na semana'}
                </Text>
              </FramedCard>

              <FramedCard
                variant="amber"
                title="TOTAL"
                className="flex-1"
                bodyClassName="py-3.5 px-3.5"
              >
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  className="font-display text-[38px] leading-[42px] text-text-on-amber"
                >
                  {stats.totalWorkouts}
                </Text>
                <Text className="font-sans-medium text-[12px] leading-[16px] text-text-on-amber/80 mt-1">
                  {stats.totalWorkouts === 1 ? 'treino concluído' : 'treinos concluídos'}
                </Text>
              </FramedCard>
            </View>
          </FadeSlideIn>

          {/* Current Week Strip (Mon–Sun) */}
          <FadeSlideIn delay={90}>
            <FramedCard
              title="SEMANA ATUAL"
              rightLabel={monthLabel}
              bodyClassName="p-3"
            >
              <View className="flex-row gap-1.5">
                {weekDays.map((day) => {
                  const done = completedSet.has(day.key);
                  const isToday = day.isToday;

                  const containerClass = isToday
                    ? 'bg-amber border-amber-light'
                    : done
                      ? 'bg-bone border-bone-light'
                      : 'bg-surface-elevated border-border';

                  const labelClass =
                    isToday || done ? 'text-text-on-amber/80' : 'text-text-secondary';
                  const numClass =
                    isToday || done ? 'text-text-on-amber' : 'text-text';

                  return (
                    <View
                      key={day.key}
                      className={`flex-1 items-center py-2 px-0.5 border ${containerClass}`}
                    >
                      <Text
                        numberOfLines={1}
                        className={`font-display-semi text-[9px] tracking-[0.5px] uppercase ${labelClass}`}
                      >
                        {day.label}
                      </Text>
                      <Text
                        className={`font-mono-bold text-[13px] mt-1 ${numClass}`}
                      >
                        {String(day.dayNumber).padStart(2, '0')}
                      </Text>
                      <View className="h-3.5 mt-1 items-center justify-center">
                        {done ? (
                          <Check
                            size={12}
                            color={COLORS.textOnAmber}
                            strokeWidth={3}
                          />
                        ) : isToday ? (
                          <View className="w-1.5 h-1.5 bg-text-on-amber" />
                        ) : (
                          <View className="w-1.5 h-0.5 bg-border" />
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            </FramedCard>
          </FadeSlideIn>

          {/* Next Workout Card */}
          <FadeSlideIn delay={130}>
            <FramedCard
              title="PRÓXIMO TREINO"
              rightLabel={stats.routinesCount > 0 ? 'PRONTO' : 'SEM ROTINA'}
              accent
            >
              <View className="gap-4">
                <View className="gap-1">
                  <Text className="font-display text-[22px] leading-[26px] text-text">
                    {stats.routinesCount > 0
                      ? 'Suas rotinas estão prontas'
                      : 'Comece seu primeiro treino'}
                  </Text>
                  <Text className="font-sans text-[13px] leading-[19px] text-text-secondary">
                    {stats.routinesCount > 0
                      ? 'Acesse a aba Treinos para conferir suas rotinas e o catálogo de exercícios.'
                      : 'Ainda não há rotinas ou sessões registradas. Explore os exercícios e prepare sua primeira ficha.'}
                  </Text>
                </View>

                <MetricGrid
                  items={[
                    { label: 'ROTINAS', value: String(stats.routinesCount) },
                    { label: 'NA SEMANA', value: String(stats.weekWorkouts), accent: true },
                    { label: 'TOTAL', value: String(stats.totalWorkouts) },
                  ]}
                />

                <Button
                  label="ABRIR TREINOS"
                  variant="primary"
                  rightIcon={
                    <ArrowRight size={17} color={COLORS.textOnAmber} strokeWidth={2.4} />
                  }
                  onPress={() => router.push('/(tabs)/workouts')}
                />
              </View>
            </FramedCard>
          </FadeSlideIn>
        </View>
      </ScrollView>
    </Screen>
  );
}
