import React from 'react';
import { Text, View } from 'react-native';
import { Flame, Send } from 'lucide-react-native';
import { HudBadge } from '@/components/ui/HudBadge';
import { HudButton } from '@/components/ui/HudButton';
import { HudCard } from '@/components/ui/HudCard';
import type { TrainerStudent } from '@/data/mockExercises';
import { useThemeColors } from '@/theme/useThemeColors';

interface StudentCardProps {
  student: TrainerStudent;
  onAssignPress: (student: TrainerStudent) => void;
}

export function StudentCard({ student, onAssignPress }: StudentCardProps) {
  const { colors } = useThemeColors();
  const strongAdherence = student.adherencePct >= 85;

  return (
    <HudCard
      variant="carbon"
      code={student.code}
      label={student.focus}
      rightSlot={
        <HudBadge
          label={`${student.adherencePct}% FREQ`}
          tone={strongAdherence ? 'solid-sage' : 'signal'}
        />
      }
    >
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1">
          <Text className="font-display text-[18px] text-ink">
            {student.name}
          </Text>
          <Text className="font-mono text-[11px] text-ink-muted mt-0.5">
            Último: {student.lastSession}
          </Text>
        </View>

        <View className="flex-row items-center gap-1 px-2 py-1 bg-signal-soft border border-signal/50 rounded-[2px]">
          <Flame size={12} color={colors.signal} />
          <Text className="font-mono-bold text-[10px] text-signal-text">
            {student.streakDays}D
          </Text>
        </View>
      </View>

      <View className="mt-3 p-2.5 bg-recessed border border-hairline rounded-xs flex-row items-center justify-between">
        <Text className="font-mono text-[10px] text-ink-muted uppercase">
          PRÓXIMO AGENDADO
        </Text>
        <Text
          numberOfLines={1}
          className="font-mono-bold text-[11px] text-ink max-w-[190px]"
        >
          {student.nextWorkout}
        </Text>
      </View>

      <View className="mt-3">
        <HudButton
          label="ENVIAR / AGENDAR TREINO"
          rightCode="→ ALU"
          variant="sage"
          icon={<Send size={13} color={colors.inkOnFill} />}
          onPress={() => onAssignPress(student)}
        />
      </View>
    </HudCard>
  );
}
