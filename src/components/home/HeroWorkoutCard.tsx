import React from 'react';
import { Text, View } from 'react-native';
import { CheckCircle2, Clock, Flame, Play, UserCheck } from 'lucide-react-native';
import { HudBadge } from '@/components/ui/HudBadge';
import { HudButton } from '@/components/ui/HudButton';
import { HudCard } from '@/components/ui/HudCard';
import { MODALITY_LABEL, type WorkoutItem } from '@/data/mockWorkouts';
import { useThemeColors } from '@/theme/useThemeColors';

interface HeroWorkoutCardProps {
  workout: WorkoutItem;
  onStartPress: (workout: WorkoutItem) => void;
}

export function HeroWorkoutCard({ workout, onStartPress }: HeroWorkoutCardProps) {
  const { colors } = useThemeColors();
  const isToday = workout.status === 'today';
  const isCompleted = workout.status === 'completed';

  const statusBadge = isToday
    ? { label: 'HOJE', tone: 'solid-signal' as const }
    : isCompleted
      ? { label: 'CONCLUÍDO', tone: 'solid-sage' as const }
      : { label: 'AGENDADO', tone: 'neutral' as const };

  return (
    <HudCard
      variant={isCompleted ? 'sage-soft' : 'carbon'}
      code={workout.code}
      label={workout.dateLabel}
      showStripes
      accent={isToday ? 'signal' : isCompleted ? 'sage' : 'none'}
      rightSlot={<HudBadge label={statusBadge.label} tone={statusBadge.tone} dot />}
    >
      {/* Modality & Personal tags */}
      <View className="flex-row flex-wrap items-center gap-2 mb-3">
        <HudBadge
          label={MODALITY_LABEL[workout.modality]}
          tone={workout.modality === 'academia' ? 'solid-sage' : 'signal'}
        />
        <HudBadge label={workout.formatTag} tone="neutral" />
        {workout.assignedBy && (
          <View className="flex-row items-center gap-1 px-2 py-1 rounded-[2px] bg-sage-fill border border-sage-fill-bright">
            <UserCheck size={11} color={colors.inkOnFill} />
            <Text className="font-mono-bold text-[10px] tracking-wider text-ink-on-fill uppercase">
              {workout.assignedBy}
            </Text>
          </View>
        )}
      </View>

      {/* Main Title */}
      <Text className="font-display text-[21px] leading-[25px] text-ink tracking-tight uppercase">
        {workout.title}
      </Text>
      <Text className="font-sans text-[13px] leading-[18px] text-ink-muted mt-1">
        {workout.subtitle}
      </Text>

      {/* Clean 3-column Telemetry Bar */}
      <View className="flex-row mt-4 border border-hairline bg-recessed rounded-xs">
        <View className="flex-1 p-2.5 border-r border-hairline">
          <View className="flex-row items-center gap-1">
            <Clock size={11} color={colors.inkMuted} />
            <Text className="font-mono text-[9px] tracking-widest text-ink-muted uppercase">
              DURAÇÃO
            </Text>
          </View>
          <Text className="font-mono-bold text-[15px] text-ink mt-1">
            {workout.durationMin} min
          </Text>
        </View>

        <View className="flex-1 p-2.5 border-r border-hairline">
          <Text className="font-mono text-[9px] tracking-widest text-ink-muted uppercase">
            {workout.metricA.label}
          </Text>
          <Text className="font-mono-bold text-[15px] text-ink mt-1">
            {workout.metricA.value}
          </Text>
        </View>

        <View className="flex-1 p-2.5">
          <Text className="font-mono text-[9px] tracking-widest text-ink-muted uppercase">
            {workout.metricB.label}
          </Text>
          <Text className="font-mono-bold text-[15px] text-signal-text mt-1">
            {workout.metricB.value}
          </Text>
        </View>
      </View>

      {/* Exercise preview list */}
      <View className="mt-4 gap-2">
        <View className="flex-row items-center justify-between">
          <Text className="font-mono-bold text-[10px] tracking-[1.3px] text-ink-secondary uppercase">
            BLOCO PRINCIPAL
          </Text>
          <View className="flex-row items-center gap-1">
            <Flame size={12} color={colors.signal} />
            <Text className="font-mono-bold text-[10px] text-signal-text uppercase">
              +{workout.xp} XP
            </Text>
          </View>
        </View>

        {workout.exercises.map((item, index) => (
          <View
            key={item.name}
            className="flex-row items-center justify-between py-2 px-3 bg-recessed border border-hairline rounded-xs"
          >
            <View className="flex-row items-center gap-2.5 flex-1 pr-2">
              {item.done ? (
                <CheckCircle2 size={14} color={colors.success} />
              ) : (
                <View className="px-1.5 py-0.5 bg-sage-fill rounded-[2px]">
                  <Text className="font-mono-bold text-[9px] text-ink-on-fill">
                    0{index + 1}
                  </Text>
                </View>
              )}
              <Text
                numberOfLines={1}
                className={`font-sans-medium text-[13px] flex-1 ${
                  item.done ? 'text-ink-muted line-through' : 'text-ink'
                }`}
              >
                {item.name}
              </Text>
            </View>
            <Text className="font-mono text-[11px] text-ink-secondary">
              {item.target}
            </Text>
          </View>
        ))}
      </View>

      {/* Primary Action */}
      <View className="mt-4">
        <HudButton
          label={
            isToday
              ? 'INICIAR TREINO'
              : isCompleted
                ? 'VER RESUMO DO TREINO'
                : 'VER FICHA COMPLETA'
          }
          rightCode={isToday ? '→ GO' : isCompleted ? '100%' : 'VER'}
          variant={isToday ? 'primary' : isCompleted ? 'sage' : 'secondary'}
          icon={
            isToday ? (
              <Play size={14} color={colors.inkOnFill} fill={colors.inkOnFill} />
            ) : undefined
          }
          onPress={() => onStartPress(workout)}
        />
      </View>
    </HudCard>
  );
}
