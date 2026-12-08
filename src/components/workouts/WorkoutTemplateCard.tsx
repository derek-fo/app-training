import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Play,
  Send,
  UserCheck,
  Users,
} from 'lucide-react-native';
import { HudBadge } from '@/components/ui/HudBadge';
import { HudButton } from '@/components/ui/HudButton';
import { HudCard } from '@/components/ui/HudCard';
import type { WorkoutTemplate } from '@/data/mockExercises';
import { MODALITY_LABEL } from '@/data/mockWorkouts';
import { useThemeColors } from '@/theme/useThemeColors';

interface WorkoutTemplateCardProps {
  workout: WorkoutTemplate;
  actionMode: 'start' | 'assign';
  onAction: (workout: WorkoutTemplate) => void;
}

export function WorkoutTemplateCard({
  workout,
  actionMode,
  onAction,
}: WorkoutTemplateCardProps) {
  const { colors } = useThemeColors();
  const [expanded, setExpanded] = useState(false);

  const isFromTrainer = workout.source === 'from-trainer';

  return (
    <HudCard
      variant={isFromTrainer ? 'sage-soft' : 'carbon'}
      code={workout.code}
      label={`${workout.durationMin} MIN · ${workout.exercises.length} EXERCÍCIOS`}
      showStripes
      accent={isFromTrainer ? 'sage' : 'none'}
      rightSlot={
        isFromTrainer && workout.assignedBy ? (
          <View className="flex-row items-center gap-1 px-2 py-0.5 bg-sage-fill rounded-[2px]">
            <UserCheck size={10} color={colors.inkOnFill} />
            <Text className="font-mono-bold text-[9px] text-ink-on-fill uppercase">
              {workout.assignedBy}
            </Text>
          </View>
        ) : workout.assignedCount !== undefined ? (
          <View className="flex-row items-center gap-1 px-2 py-0.5 bg-sage-fill rounded-[2px]">
            <Users size={10} color={colors.inkOnFill} />
            <Text className="font-mono-bold text-[9px] text-ink-on-fill uppercase">
              {workout.assignedCount} ALUNOS
            </Text>
          </View>
        ) : undefined
      }
    >
      {/* Tags */}
      <View className="flex-row flex-wrap items-center gap-2 mb-2.5">
        <HudBadge
          label={MODALITY_LABEL[workout.modality]}
          tone={workout.modality === 'academia' ? 'solid-sage' : 'signal'}
        />
        <HudBadge label={workout.formatTag} tone="neutral" />
      </View>

      {/* Title */}
      <Text className="font-display text-[19px] leading-[23px] text-ink uppercase">
        {workout.title}
      </Text>

      {/* Quick Meta + Expand Trigger */}
      <View className="flex-row items-center justify-between mt-3 pt-2.5 border-t border-hairline">
        <View className="flex-row items-center gap-1.5">
          <Clock size={12} color={colors.inkMuted} />
          <Text className="font-mono text-[11px] text-ink-muted">
            {workout.durationMin} min · {workout.exercises.length} blocos
          </Text>
        </View>

        <Pressable
          onPress={() => setExpanded((prev) => !prev)}
          className="flex-row items-center gap-1 py-1 px-2 bg-recessed border border-hairline rounded-[2px] active:opacity-75"
        >
          <Text className="font-mono-bold text-[10px] tracking-wider text-ink-secondary uppercase">
            {expanded ? 'OCULTAR' : 'EXERCÍCIOS'}
          </Text>
          {expanded ? (
            <ChevronUp size={13} color={colors.inkSecondary} />
          ) : (
            <ChevronDown size={13} color={colors.inkSecondary} />
          )}
        </Pressable>
      </View>

      {/* Expandable Exercise List */}
      {expanded && (
        <View className="mt-3 gap-1.5">
          {workout.exercises.map((ex, idx) => (
            <View
              key={`${workout.id}-${ex.name}-${idx}`}
              className="flex-row items-center justify-between py-2 px-2.5 bg-recessed border border-hairline rounded-xs"
            >
              <View className="flex-row items-center gap-2 flex-1 pr-2">
                <View className="px-1.5 py-0.5 bg-sage-fill rounded-[2px]">
                  <Text className="font-mono-bold text-[9px] text-ink-on-fill">
                    0{idx + 1}
                  </Text>
                </View>
                <Text numberOfLines={1} className="font-sans-medium text-[12px] text-ink flex-1">
                  {ex.name}
                </Text>
              </View>
              <Text className="font-mono text-[10px] text-ink-muted">
                {ex.target}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Action Button */}
      <View className="mt-3.5">
        <HudButton
          label={actionMode === 'start' ? 'INICIAR TREINO' : 'ENVIAR PARA ALUNO'}
          rightCode={actionMode === 'start' ? '→ GO' : 'ENVIAR'}
          variant={actionMode === 'start' ? (isFromTrainer ? 'sage' : 'primary') : 'sage'}
          icon={
            actionMode === 'start' ? (
              <Play size={13} color={colors.inkOnFill} fill={colors.inkOnFill} />
            ) : (
              <Send size={13} color={colors.inkOnFill} />
            )
          }
          onPress={() => onAction(workout)}
        />
      </View>
    </HudCard>
  );
}
