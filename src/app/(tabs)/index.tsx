import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppState,
  Platform,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { ArrowRight, Check } from 'lucide-react-native';
import {
  Button,
  ErrorState,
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
import { useNavigationLock } from '@/hooks/useNavigationLock';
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

function parseLocalDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function buildWeekDaysForDateKey(todayKey: string) {
  const reference = parseLocalDateKey(todayKey);
  const weekStartStr = getLocalWeekStart(reference);
  const monday = parseLocalDateKey(weekStartStr);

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

function msUntilNextLocalMidnight(now: Date = new Date()): number {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    1,
    0,
  );
  return Math.max(1000, nextMidnight.getTime() - now.getTime());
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
  const { fontScale } = useWindowDimensions();
  const { runNavigation } = useNavigationLock();
  const nativeKpiMinWidth =
    Platform.OS !== 'web' && fontScale > 1.25
      ? Math.round(130 * fontScale)
      : undefined;
  const [todayKey, setTodayKey] = useState(() => toLocalDateKey(new Date()));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [stats, setStats] = useState<HomeStats>({
    weekWorkouts: 0,
    totalWorkouts: 0,
    weeklyGoal: null,
    routinesCount: 0,
    completedDayKeys: [],
  });

  const weekScrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const weekViewportWidthRef = useRef(0);
  const weekContentWidthRef = useRef(0);
  const todayLayoutRef = useRef<{ x: number; width: number } | null>(null);
  const lastWeekScrollSignatureRef = useRef('');

  const scrollTodayIntoView = useCallback(() => {
    const scrollView = weekScrollRef.current;
    const todayLayout = todayLayoutRef.current;
    const viewportWidth = weekViewportWidthRef.current;
    const contentWidth = weekContentWidthRef.current;

    if (
      !scrollView ||
      !todayLayout ||
      viewportWidth <= 0 ||
      contentWidth <= viewportWidth + 1
    ) {
      return;
    }

    const signature = `${todayKey}:${Math.round(viewportWidth)}:${Math.round(contentWidth)}:${Math.round(todayLayout.x)}`;
    if (lastWeekScrollSignatureRef.current === signature) {
      return;
    }
    lastWeekScrollSignatureRef.current = signature;

    const maxScrollX = Math.max(0, contentWidth - viewportWidth);
    const targetX = Math.min(
      maxScrollX,
      Math.max(0, todayLayout.x - (viewportWidth - todayLayout.width) / 2),
    );
    scrollView.scrollTo({ x: targetX, animated: false });
  }, [todayKey]);

  const refreshTodayKey = useCallback(() => {
    const currentKey = toLocalDateKey(new Date());
    setTodayKey((prev) => (prev === currentKey ? prev : currentKey));
  }, []);

  // Update day when returning from background or when midnight passes while open
  useEffect(() => {
    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshTodayKey();
      }
    });

    const handleVisibility = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        refreshTodayKey();
      }
    };

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibility);
    }

    return () => {
      appStateSub.remove();
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibility);
      }
    };
  }, [refreshTodayKey]);

  useEffect(() => {
    const delay = msUntilNextLocalMidnight();
    const timer = setTimeout(() => {
      refreshTodayKey();
    }, delay);
    return () => clearTimeout(timer);
  }, [todayKey, refreshTodayKey]);

  const weekDays = useMemo(() => buildWeekDaysForDateKey(todayKey), [todayKey]);
  const monthLabel = useMemo(() => {
    const ref = parseLocalDateKey(todayKey);
    return `${MONTH_SHORT[ref.getMonth()]} ${ref.getFullYear()}`;
  }, [todayKey]);

  const firstName = useMemo(() => {
    const trimmed = user?.name?.trim() ?? '';
    return trimmed ? trimmed.split(/\s+/)[0] : '';
  }, [user?.name]);

  const loadData = useCallback(async () => {
    refreshTodayKey();
    const effectiveKey = toLocalDateKey(new Date());
    const keyToUse = effectiveKey !== todayKey ? effectiveKey : todayKey;
    const referenceDate = parseLocalDateKey(keyToUse);
    const weekStart = getLocalWeekStart(referenceDate);
    const currentWeekDays = buildWeekDaysForDateKey(keyToUse);

    try {
      const [sessions, goal, routines] = await Promise.all([
        sessionRepository.listCompleted(500),
        weeklyGoalRepository.getGoalEffectiveForWeek(weekStart),
        routineRepository.list(),
      ]);

      const weekKeys = new Set(currentWeekDays.map((day) => day.key));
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
      setLoadError(null);
    } catch {
      setLoadError('Não foi possível carregar o resumo de treinos.');
    }
  }, [todayKey, refreshTodayKey]);

  useFocusEffect(
    useCallback(() => {
      lastWeekScrollSignatureRef.current = '';
      loadData();
      scrollTodayIntoView();
    }, [loadData, scrollTodayIntoView]),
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
              {/* Two Solid KPI Blocks Side by Side: Bone + Amber */}
          <FadeSlideIn delay={50}>
            <View className="flex-row flex-wrap gap-3">
              <View
                style={
                  nativeKpiMinWidth !== undefined
                    ? { minWidth: nativeKpiMinWidth }
                    : undefined
                }
                className="flex-1 min-w-[8.25rem]"
              >
                <FramedCard
                  variant="bone"
                  title="SEMANA"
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
              </View>

              <View
                style={
                  nativeKpiMinWidth !== undefined
                    ? { minWidth: nativeKpiMinWidth }
                    : undefined
                }
                className="flex-1 min-w-[8.25rem]"
              >
                <FramedCard
                  variant="amber"
                  title="TOTAL"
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
            </View>
          </FadeSlideIn>

          {/* Current Week Strip (Mon–Sun) */}
          <FadeSlideIn delay={90}>
            <FramedCard
              title="SEMANA ATUAL"
              rightLabel={monthLabel}
              bodyClassName="p-3"
            >
              <ScrollView
                ref={weekScrollRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ flexGrow: 1, gap: 6 }}
                onLayout={(event) => {
                  weekViewportWidthRef.current = event.nativeEvent.layout.width;
                  scrollTodayIntoView();
                }}
                onContentSizeChange={(contentWidth) => {
                  weekContentWidthRef.current = contentWidth;
                  scrollTodayIntoView();
                }}
              >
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
                      onLayout={
                        isToday
                          ? (event) => {
                              todayLayoutRef.current = {
                                x: event.nativeEvent.layout.x,
                                width: event.nativeEvent.layout.width,
                              };
                              scrollTodayIntoView();
                            }
                          : undefined
                      }
                      className={`flex-1 min-w-[30px] items-center py-2 px-1 border ${containerClass}`}
                    >
                      <Text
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
              </ScrollView>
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
                  onPress={() =>
                    runNavigation(() => router.push('/(tabs)/workouts'))
                  }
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
