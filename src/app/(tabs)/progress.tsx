import React, { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  ErrorState,
  FadeSlideIn,
  FramedCard,
  MetricGrid,
  NumberedRow,
  Screen,
  SectionTitle,
} from '@/components/ui';
import { sessionRepository } from '@/db/repositories';
import { getLocalWeekStart } from '@/db/utils';

interface ProgressSummary {
  totalSessions: number;
  weekSessions: number;
  lastDateLabel: string;
}

function formatShortLocalDate(iso: string): string {
  const date = new Date(iso);
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}`;
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function ProgressScreen() {
  const [loadError, setLoadError] = useState<string | null>(null);
  const [summary, setSummary] = useState<ProgressSummary>({
    totalSessions: 0,
    weekSessions: 0,
    lastDateLabel: '—',
  });

  const loadData = useCallback(async () => {
    try {
      const sessions = await sessionRepository.listCompleted(500);

      const weekStart = getLocalWeekStart();
      const [y, m, d] = weekStart.split('-').map(Number);
      const monday = new Date(y, m - 1, d);
      const weekKeys = new Set<string>();
      for (let i = 0; i < 7; i += 1) {
        const cur = new Date(monday);
        cur.setDate(monday.getDate() + i);
        weekKeys.add(toLocalDateKey(cur));
      }

      const weekSessions = sessions.filter((session) =>
        weekKeys.has(toLocalDateKey(new Date(session.startedAt))),
      ).length;

      setSummary({
        totalSessions: sessions.length,
        weekSessions,
        lastDateLabel:
          sessions.length > 0 ? formatShortLocalDate(sessions[0].startedAt) : '—',
      });
      setLoadError(null);
    } catch {
      setLoadError('Não foi possível carregar os dados de evolução.');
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
            <SectionTitle overline="HISTÓRICO E CARGAS" title="Evolução" />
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
              {/* Solid Bone Hero Block */}
          <FadeSlideIn delay={50}>
            <FramedCard
              variant="bone"
              title="SESSÕES CONCLUÍDAS"
              rightLabel="HISTÓRICO"
              showChevrons
            >
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                className="font-display text-[40px] leading-[44px] text-text-on-bone"
              >
                {summary.totalSessions}
              </Text>
              <Text className="font-sans-medium text-[13px] leading-[18px] text-text-on-bone/80 mt-1">
                {summary.totalSessions === 0
                  ? 'Conclua seus primeiros treinos para acompanhar a progressão aqui.'
                  : summary.totalSessions === 1
                    ? 'sessão concluída neste aparelho'
                    : 'sessões concluídas neste aparelho'}
              </Text>
            </FramedCard>
          </FadeSlideIn>

          {/* Metrics Overview */}
          <FadeSlideIn delay={100}>
            <FramedCard
              title="INDICADORES"
              rightLabel={summary.totalSessions > 0 ? 'ATIVO' : 'SEM REGISTROS'}
              accent
            >
              <View className="gap-4">
                <MetricGrid
                  items={[
                    { label: 'SEMANA', value: String(summary.weekSessions), accent: true },
                    { label: 'TOTAL', value: String(summary.totalSessions) },
                    { label: 'ÚLTIMO', value: summary.lastDateLabel },
                  ]}
                />

                <View className="border-t border-border pt-2">
                  <NumberedRow
                    index={1}
                    title="Histórico de sessões"
                    subtitle="Datas, duração e séries realizadas"
                    rightText={summary.totalSessions > 0 ? `${summary.totalSessions}` : '0'}
                  />
                  <NumberedRow
                    index={2}
                    title="Progressão de carga"
                    subtitle="Evolução por exercício ao longo das semanas"
                    rightText="—"
                  />
                  <NumberedRow
                    index={3}
                    title="Volume de treino"
                    subtitle="Total de carga movimentada por sessão"
                    rightText="—"
                    isLast
                  />
                </View>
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
