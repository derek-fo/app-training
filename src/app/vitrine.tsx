import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Clock,
  Dumbbell,
  Layers,
  Play,
  Timer,
  TrendingUp,
} from 'lucide-react-native';
import {
  Badge,
  Button,
  FadeSlideIn,
  FramedCard,
  MetricGrid,
  NumberedRow,
  Screen,
  SectionTitle,
} from '@/components/ui';
import { COLORS } from '@/theme/tokens';

type ShowcaseTab = 'inicio' | 'treino' | 'resumo';

const SHOWCASE_TABS: { key: ShowcaseTab; label: string }[] = [
  { key: 'inicio', label: '01 · INÍCIO' },
  { key: 'treino', label: '02 · TREINO' },
  { key: 'resumo', label: '03 · RESUMO' },
];

// Hardcoded sample data — strictly confined to DEV Vitrine. Never reads or writes DB.
const SAMPLE_WEEK = [
  { label: 'SEG', day: '18', done: true, today: false },
  { label: 'TER', day: '19', done: false, today: false },
  { label: 'QUA', day: '20', done: true, today: false },
  { label: 'QUI', day: '21', done: false, today: false },
  { label: 'SEX', day: '22', done: true, today: false },
  { label: 'SÁB', day: '23', done: false, today: true },
  { label: 'DOM', day: '24', done: false, today: false },
] as const;

const SAMPLE_NEXT_EXERCISES = [
  { name: 'Puxada frontal', detail: '4 séries · 10-12 reps', load: '60 kg' },
  { name: 'Remada curvada', detail: '4 séries · 8-10 reps', load: '70 kg' },
  { name: 'Remada baixa neutra', detail: '3 séries · 12 reps', load: '55 kg' },
  { name: 'Rosca direta barra W', detail: '3 séries · 10-12 reps', load: '28 kg' },
] as const;

const SAMPLE_ACTIVE_SETS = [
  {
    id: 'aq',
    tag: 'AQ',
    isWarmup: true,
    prev: '40×12',
    kg: '40',
    reps: '12',
    done: true,
  },
  {
    id: 's1',
    tag: '01',
    isWarmup: false,
    prev: '60×12',
    kg: '65',
    reps: '10',
    done: true,
  },
  {
    id: 's2',
    tag: '02',
    isWarmup: false,
    prev: '60×12',
    kg: '65',
    reps: '10',
    done: false,
  },
  {
    id: 's3',
    tag: '03',
    isWarmup: false,
    prev: '60×11',
    kg: '65',
    reps: '—',
    done: false,
  },
] as const;

const SAMPLE_SUMMARY_EXERCISES = [
  { name: 'Puxada frontal', detail: '4 séries válidas · topo 65 kg × 10', right: '2.520 kg' },
  { name: 'Remada curvada', detail: '4 séries válidas · topo 70 kg × 9', right: '2.240 kg' },
  { name: 'Remada baixa neutra', detail: '3 séries válidas · topo 55 kg × 12', right: '1.320 kg' },
  { name: 'Rosca direta barra W', detail: '3 séries válidas · topo 28 kg × 10', right: '760 kg' },
] as const;

function VitrineInicio() {
  return (
    <View className="gap-4">
      <FadeSlideIn delay={0}>
        <SectionTitle overline="RESUMO DE TREINO" title="Olá, Derek" />
      </FadeSlideIn>

      {/* Two solid blocks: Bone (Meta 3/4) + Amber (Ciclo 2/4) */}
      <FadeSlideIn delay={40}>
        <View className="flex-row gap-3">
          <FramedCard
            variant="bone"
            title="META"
            className="flex-1"
            bodyClassName="py-3.5 px-3.5"
          >
            <Text className="font-display text-[38px] leading-[42px] text-text-on-bone">
              3/4
            </Text>
            <Text className="font-sans-medium text-[12px] leading-[16px] text-text-on-bone/80 mt-1">
              treinos na semana
            </Text>
          </FramedCard>

          <FramedCard
            variant="amber"
            title="CICLO"
            className="flex-1"
            bodyClassName="py-3.5 px-3.5"
          >
            <Text className="font-display text-[38px] leading-[42px] text-text-on-amber">
              2/4
            </Text>
            <Text className="font-sans-medium text-[12px] leading-[16px] text-text-on-amber/80 mt-1">
              rotinas concluídas
            </Text>
          </FramedCard>
        </View>
      </FadeSlideIn>

      {/* Current week strip */}
      <FadeSlideIn delay={80}>
        <FramedCard title="SEMANA ATUAL" rightLabel="3 FEITOS" bodyClassName="p-3">
          <View className="flex-row gap-1.5">
            {SAMPLE_WEEK.map((day) => {
              const containerClass = day.today
                ? 'bg-amber border-amber-light'
                : day.done
                  ? 'bg-bone border-bone-light'
                  : 'bg-surface-elevated border-border';

              const textClass =
                day.today || day.done ? 'text-text-on-amber' : 'text-text';
              const subClass =
                day.today || day.done
                  ? 'text-text-on-amber/80'
                  : 'text-text-secondary';

              return (
                <View
                  key={day.label}
                  className={`flex-1 items-center py-2 px-0.5 border ${containerClass}`}
                >
                  <Text
                    numberOfLines={1}
                    className={`font-display-semi text-[9px] tracking-[0.5px] uppercase ${subClass}`}
                  >
                    {day.label}
                  </Text>
                  <Text className={`font-mono-bold text-[13px] mt-1 ${textClass}`}>
                    {day.day}
                  </Text>
                  <View className="h-3.5 mt-1 items-center justify-center">
                    {day.done ? (
                      <Check size={12} color={COLORS.textOnBone} strokeWidth={3} />
                    ) : day.today ? (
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

      {/* Next workout: Costas e bíceps */}
      <FadeSlideIn delay={110}>
        <FramedCard
          title="PRÓXIMO TREINO"
          rightLabel="14 SÉRIES"
          accent
        >
          <View className="gap-3.5">
            <View className="flex-row items-center justify-between gap-2">
              <Text className="font-display text-[24px] leading-[28px] text-text flex-1">
                Costas e bíceps
              </Text>
              <Badge label="4 exercícios" variant="amber" />
            </View>

            <View className="border-t border-border pt-1">
              {SAMPLE_NEXT_EXERCISES.map((ex, idx) => (
                <NumberedRow
                  key={ex.name}
                  index={idx + 1}
                  title={ex.name}
                  subtitle={ex.detail}
                  rightText={ex.load}
                  isLast={idx === SAMPLE_NEXT_EXERCISES.length - 1}
                />
              ))}
            </View>

            <Button
              label="INICIAR"
              variant="primary"
              icon={<Play size={16} color={COLORS.textOnAmber} fill={COLORS.textOnAmber} />}
              rightIcon={<ArrowRight size={17} color={COLORS.textOnAmber} strokeWidth={2.4} />}
              onPress={() => {}}
            />
          </View>
        </FramedCard>
      </FadeSlideIn>

      {/* Last workout */}
      <FadeSlideIn delay={140}>
        <FramedCard title="ÚLTIMO TREINO" rightLabel="SEX · 22/08">
          <View className="gap-3">
            <Text className="font-display text-[20px] leading-[24px] text-text">
              Peito e tríceps
            </Text>
            <MetricGrid
              items={[
                { label: 'DURAÇÃO', value: '52 min' },
                { label: 'VOLUME', value: '7.420 kg', accent: true },
                { label: 'SÉRIES', value: '16' },
              ]}
            />
          </View>
        </FramedCard>
      </FadeSlideIn>
    </View>
  );
}

function VitrineTreino() {
  return (
    <View className="gap-4">
      {/* Top Active Timer Header (Solid Bone) */}
      <FadeSlideIn delay={0}>
        <FramedCard
          variant="bone"
          title="TREINO EM ANDAMENTO"
          rightLabel="AO VIVO"
          showChevrons
          bodyClassName="py-3.5 px-4"
        >
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1">
              <Text className="font-display text-[22px] leading-[26px] text-text-on-bone">
                Costas e bíceps
              </Text>
              <View className="flex-row items-center gap-1.5 mt-1">
                <Clock size={13} color={COLORS.textOnBone} />
                <Text className="font-mono-bold text-[12px] text-text-on-bone/80">
                  Série 2 de 14 válidas
                </Text>
              </View>
            </View>

            <View className="bg-bg px-3 py-2 border border-text-on-bone/30 items-end">
              <Text className="font-display-semi text-[9px] tracking-[1px] text-text-secondary uppercase">
                TEMPO
              </Text>
              <Text className="font-mono-bold text-[22px] leading-[26px] text-amber">
                38:14
              </Text>
            </View>
          </View>
        </FramedCard>
      </FadeSlideIn>

      {/* Running Rest Timer */}
      <FadeSlideIn delay={40}>
        <FramedCard
          title="DESCANSO RODANDO"
          rightLabel="90 S PADRÃO"
          accent
          bodyClassName="py-3 px-4"
        >
          <View className="gap-2.5">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <Timer size={18} color={COLORS.amber} />
                <Text className="font-mono-bold text-[28px] leading-[32px] text-amber">
                  01:12
                </Text>
              </View>
              <View className="flex-row gap-2">
                <View className="min-h-[40px] px-3 bg-surface-elevated border border-border justify-center">
                  <Text className="font-mono-bold text-[12px] text-text">+15s</Text>
                </View>
                <View className="min-h-[40px] px-3 bg-graphite border border-border justify-center">
                  <Text className="font-display-semi text-[11px] tracking-[1px] text-text uppercase">
                    PULAR
                  </Text>
                </View>
              </View>
            </View>

            {/* Progress bar */}
            <View className="h-2 bg-surface-elevated border border-border overflow-hidden">
              <View className="h-full bg-amber" style={{ width: '78%' }} />
            </View>
          </View>
        </FramedCard>
      </FadeSlideIn>

      {/* Progression Callout: Hora de subir a carga */}
      <FadeSlideIn delay={70}>
        <FramedCard
          variant="amber"
          title="PROGRESSÃO DE CARGA"
          showChevrons
          bodyClassName="py-3 px-4"
        >
          <View className="flex-row items-start gap-2.5">
            <TrendingUp size={20} color={COLORS.textOnAmber} strokeWidth={2.4} />
            <View className="flex-1">
              <Text className="font-display text-[15px] tracking-[0.8px] text-text-on-amber uppercase">
                Hora de subir a carga
              </Text>
              <Text className="font-sans text-[12px] leading-[17px] text-text-on-amber/85 mt-0.5">
                Na última sessão você completou 12 reps com 60 kg em Puxada frontal.
              </Text>
            </View>
          </View>
        </FramedCard>
      </FadeSlideIn>

      {/* Exercise Card with Photo + Set Rows */}
      <FadeSlideIn delay={100}>
        <FramedCard title="EXERCÍCIO 01" rightLabel="COSTAS" accent bodyClassName="p-3">
          <View className="gap-3">
            {/* Exercise Header with Photo Placeholder */}
            <View className="flex-row items-center gap-3 pb-3 border-b border-border">
              <View className="w-[60px] h-[60px] bg-surface-elevated border border-amber/60 items-center justify-center shrink-0">
                <Layers size={24} color={COLORS.amber} />
                <Text className="font-mono text-[9px] text-text-secondary mt-0.5">
                  FOTO
                </Text>
              </View>
              <View className="flex-1 gap-1">
                <Text className="font-display text-[20px] leading-[24px] text-text">
                  Puxada frontal
                </Text>
                <View className="flex-row items-center gap-2">
                  <Badge label="Costas" variant="neutral" />
                  <Text className="font-mono text-[11px] text-text-secondary">
                    Polia alta
                  </Text>
                </View>
              </View>
            </View>

            {/* Set Table Column Headers */}
            <View className="flex-row items-center px-1.5">
              <Text className="w-9 font-display-semi text-[10px] tracking-[0.8px] text-text-secondary uppercase">
                SÉRIE
              </Text>
              <Text className="flex-1 font-display-semi text-[10px] tracking-[0.8px] text-text-secondary uppercase text-center">
                ANTERIOR
              </Text>
              <Text className="w-14 font-display-semi text-[10px] tracking-[0.8px] text-text-secondary uppercase text-center">
                KG
              </Text>
              <Text className="w-12 font-display-semi text-[10px] tracking-[0.8px] text-text-secondary uppercase text-center">
                REPS
              </Text>
              <Text className="w-12 font-display-semi text-[10px] tracking-[0.8px] text-text-secondary uppercase text-right">
                OK
              </Text>
            </View>

            {/* Set Rows */}
            <View className="gap-2">
              {SAMPLE_ACTIVE_SETS.map((row) => {
                const isCompletedValid = row.done && !row.isWarmup;
                const rowBg = isCompletedValid
                  ? 'bg-amber/15 border-amber'
                  : row.isWarmup
                    ? 'bg-surface-elevated/70 border-border'
                    : 'bg-surface-elevated border-border';

                return (
                  <View
                    key={row.id}
                    className={`flex-row items-center px-1.5 py-2 border min-h-[48px] ${rowBg}`}
                  >
                    {/* Set number / Warmup badge */}
                    <View className="w-9 items-start">
                      <View
                        className={`px-1.5 py-0.5 border ${
                          row.isWarmup
                            ? 'bg-bone border-bone-light'
                            : isCompletedValid
                              ? 'bg-amber border-amber-light'
                              : 'bg-graphite border-border'
                        }`}
                      >
                        <Text
                          className={`font-mono-bold text-[10px] ${
                            row.isWarmup || isCompletedValid
                              ? 'text-text-on-amber'
                              : 'text-text'
                          }`}
                        >
                          {row.tag}
                        </Text>
                      </View>
                    </View>

                    {/* Previous load */}
                    <Text className="flex-1 font-mono text-[11px] text-text-secondary text-center">
                      {row.prev}
                    </Text>

                    {/* KG input box */}
                    <View className="w-14 items-center">
                      <View className="w-12 py-1.5 bg-bg border border-border items-center">
                        <Text className="font-mono-bold text-[13px] text-text">
                          {row.kg}
                        </Text>
                      </View>
                    </View>

                    {/* REPS input box */}
                    <View className="w-12 items-center">
                      <View className="w-10 py-1.5 bg-bg border border-border items-center">
                        <Text className="font-mono-bold text-[13px] text-text">
                          {row.reps}
                        </Text>
                      </View>
                    </View>

                    {/* Complete button */}
                    <View className="w-12 items-end">
                      <View
                        className={`w-9 h-9 items-center justify-center border ${
                          row.done
                            ? 'bg-amber border-amber-light'
                            : 'bg-graphite border-border'
                        }`}
                      >
                        <Check
                          size={16}
                          color={row.done ? COLORS.textOnAmber : COLORS.textSecondary}
                          strokeWidth={2.8}
                        />
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        </FramedCard>
      </FadeSlideIn>

      {/* Next exercise preview */}
      <FadeSlideIn delay={130}>
        <FramedCard title="EXERCÍCIO 02" rightLabel="PRÓXIMO" bodyClassName="p-3">
          <View className="flex-row items-center gap-3">
            <View className="w-12 h-12 bg-surface-elevated border border-border items-center justify-center">
              <Dumbbell size={20} color={COLORS.textSecondary} />
            </View>
            <View className="flex-1">
              <Text className="font-display text-[17px] text-text">
                Remada curvada
              </Text>
              <Text className="font-mono text-[11px] text-text-secondary mt-0.5">
                4 séries · anterior 70 kg × 8
              </Text>
            </View>
          </View>
        </FramedCard>
      </FadeSlideIn>
    </View>
  );
}

function VitrineResumo() {
  return (
    <View className="gap-4">
      {/* Solid Amber Hero Completion Card */}
      <FadeSlideIn delay={0}>
        <FramedCard
          variant="amber"
          title="TREINO CONCLUÍDO"
          rightLabel="SÁB · 23/08"
          showChevrons
        >
          <View className="gap-2">
            <Text className="font-display text-[30px] leading-[34px] text-text-on-amber">
              Costas e bíceps
            </Text>
            <View className="flex-row items-baseline gap-2 pt-1 border-t border-text-on-amber/20">
              <Text className="font-display text-[40px] leading-[44px] text-text-on-amber">
                6.840
              </Text>
              <Text className="font-display-semi text-[14px] tracking-[1.2px] text-text-on-amber/80 uppercase">
                KG DE VOLUME TOTAL
              </Text>
            </View>
          </View>
        </FramedCard>
      </FadeSlideIn>

      {/* Core Workout Metrics Grid */}
      <FadeSlideIn delay={50}>
        <FramedCard title="MÉTRICAS DA SESSÃO" rightLabel="RESUMO" accent>
          <View className="gap-3">
            <MetricGrid
              items={[
                { label: 'DURAÇÃO', value: '46 min' },
                { label: 'VOLUME', value: '6.840 kg', accent: true },
                { label: 'SÉRIES', value: '14' },
              ]}
            />
          </View>
        </FramedCard>
      </FadeSlideIn>

      {/* Solid Bone Record Highlight */}
      <FadeSlideIn delay={90}>
        <FramedCard
          variant="bone"
          title="NOVO RECORDE"
          rightLabel="CARGA"
          showChevrons
        >
          <View className="flex-row items-center gap-3">
            <View className="w-12 h-12 bg-bg items-center justify-center border border-text-on-bone/25 shrink-0">
              <Award size={22} color={COLORS.amber} />
            </View>
            <View className="flex-1">
              <Text className="font-display text-[19px] leading-[23px] text-text-on-bone">
                Puxada frontal
              </Text>
              <Text className="font-mono-bold text-[13px] text-text-on-bone/85 mt-0.5">
                65 kg × 10 reps (+5 kg)
              </Text>
            </View>
          </View>
        </FramedCard>
      </FadeSlideIn>

      {/* Completed Exercises Breakdown */}
      <FadeSlideIn delay={130}>
        <FramedCard title="EXERCÍCIOS REALIZADOS" rightLabel="4 DE 4">
          <View>
            {SAMPLE_SUMMARY_EXERCISES.map((ex, idx) => (
              <NumberedRow
                key={ex.name}
                index={idx + 1}
                title={ex.name}
                subtitle={ex.detail}
                rightText={ex.right}
                isLast={idx === SAMPLE_SUMMARY_EXERCISES.length - 1}
              />
            ))}
          </View>
        </FramedCard>
      </FadeSlideIn>

      <Button
        label="VOLTAR AO INÍCIO"
        variant="primary"
        rightIcon={<ArrowRight size={17} color={COLORS.textOnAmber} strokeWidth={2.4} />}
        onPress={() => router.back()}
      />
    </View>
  );
}

export default function VitrineScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const initialTab: ShowcaseTab =
    params.tab === 'treino' || params.tab === 'resumo' ? params.tab : 'inicio';
  const [activeTab, setActiveTab] = useState<ShowcaseTab>(initialTab);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/profile');
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View className="flex-1 max-w-[560px] w-full self-center">
        {/* Top Bar */}
        <View className="px-4 pt-2 pb-2 flex-row items-center justify-between border-b border-border">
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

          <Badge label="VITRINE · DADOS DE EXEMPLO" variant="amber" />
        </View>

        {/* 3-Tab Switcher */}
        <View className="px-4 pt-3 pb-2 flex-row gap-2">
          {SHOWCASE_TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                className={`flex-1 min-h-[48px] items-center justify-center border px-1 active:opacity-80 ${
                  active
                    ? 'bg-amber border-amber-light'
                    : 'bg-surface border-border'
                }`}
              >
                <Text
                  numberOfLines={1}
                  className={`font-display text-[11px] tracking-[0.8px] uppercase ${
                    active ? 'text-text-on-amber' : 'text-text'
                  }`}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <ScrollView
          key={activeTab}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        >
          {activeTab === 'inicio' && <VitrineInicio />}
          {activeTab === 'treino' && <VitrineTreino />}
          {activeTab === 'resumo' && <VitrineResumo />}
        </ScrollView>
      </View>
    </Screen>
  );
}
