import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { HudBadge } from '@/components/ui/HudBadge';
import { MODALITY_LABEL, type WorkoutItem } from '@/data/mockWorkouts';
import { useThemeColors } from '@/theme/useThemeColors';

interface WorkoutScheduleRowProps {
  workout: WorkoutItem;
  onPress: () => void;
}

export function WorkoutScheduleRow({ workout, onPress }: WorkoutScheduleRowProps) {
  const { colors } = useThemeColors();
  const isCompleted = workout.status === 'completed';

  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center justify-between border rounded-xs p-3.5 active:opacity-80 ${
        isCompleted
          ? 'bg-sage-surface border-sage/50'
          : 'bg-surface border-hairline'
      }`}
    >
      <View className="flex-row items-center gap-3 flex-1 pr-2">
        <View
          className={`w-1.5 self-stretch rounded-[1px] ${
            isCompleted
              ? 'bg-sage-fill'
              : workout.status === 'today'
                ? 'bg-signal'
                : 'bg-hairline-strong'
          }`}
        />

        <View className="flex-1 gap-1">
          <View className="flex-row items-center gap-2">
            <Text className="font-mono-bold text-[10px] tracking-widest text-ink-muted uppercase">
              {workout.dateLabel}
            </Text>
            <HudBadge
              label={MODALITY_LABEL[workout.modality]}
              tone={
                isCompleted
                  ? 'solid-sage'
                  : workout.modality === 'academia'
                    ? 'sage'
                    : 'signal'
              }
            />
          </View>

          <Text
            numberOfLines={1}
            className="font-display-semi text-[15px] text-ink uppercase"
          >
            {workout.title}
          </Text>

          <Text className="font-mono text-[11px] text-ink-muted">
            {workout.durationMin} MIN · {workout.formatTag} · +{workout.xp} XP
          </Text>
        </View>
      </View>

      <ChevronRight size={18} color={isCompleted ? colors.sage : colors.signal} />
    </Pressable>
  );
}
