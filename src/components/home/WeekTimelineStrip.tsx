import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { TimelineDay } from '@/data/mockWorkouts';

interface WeekTimelineStripProps {
  days: TimelineDay[];
  selectedDayId: string;
  onSelectDay: (dayId: string) => void;
}

export function WeekTimelineStrip({
  days,
  selectedDayId,
  onSelectDay,
}: WeekTimelineStripProps) {
  const handleSelect = (dayId: string) => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    onSelectDay(dayId);
  };

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <View className="w-2 h-2 rounded-[1px] bg-sage-fill border border-sage" />
          <Text className="font-mono-bold text-[10px] tracking-[1.4px] text-ink-secondary uppercase">
            SEMANA // PASSADO · HOJE · FUTURO
          </Text>
        </View>
        <Text className="font-mono-bold text-[10px] text-sage uppercase">
          DEZ 2026
        </Text>
      </View>

      <View className="flex-row gap-1.5">
        {days.map((day) => {
          const isSelected = day.id === selectedDayId;
          const isToday = day.relation === 'today';
          const isCompleted = day.status === 'completed';

          const containerClass = isSelected
            ? isCompleted
              ? 'bg-sage-fill border-sage-fill-bright'
              : 'bg-signal border-signal-bright'
            : isToday
              ? 'bg-signal-soft border-signal/70'
              : isCompleted
                ? 'bg-sage-surface border-sage/50'
                : 'bg-surface border-hairline';

          const weekdayClass = isSelected
            ? 'text-ink-on-fill'
            : isToday
              ? 'text-signal-text'
              : isCompleted
                ? 'text-sage'
                : 'text-ink-muted';

          return (
            <Pressable
              key={day.id}
              onPress={() => handleSelect(day.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              className={`flex-1 items-center py-2.5 px-1 rounded-xs border ${containerClass}`}
            >
              <Text className={`font-mono-bold text-[9px] tracking-wider uppercase ${weekdayClass}`}>
                {day.weekday}
              </Text>

              <Text
                className={`font-mono-bold text-[15px] mt-0.5 ${
                  isSelected ? 'text-ink-on-fill' : 'text-ink'
                }`}
              >
                {day.dayNumber}
              </Text>

              <View className="mt-1.5 h-1.5 w-5 rounded-[1px] overflow-hidden bg-black/15">
                {isCompleted && (
                  <View
                    className={`h-full w-full ${isSelected ? 'bg-[#111211]' : 'bg-sage-fill'}`}
                  />
                )}
                {day.status === 'today' && (
                  <View
                    className={`h-full w-full ${isSelected ? 'bg-[#111211]' : 'bg-signal'}`}
                  />
                )}
                {day.status === 'scheduled' && (
                  <View
                    className={`h-full w-3 ${isSelected ? 'bg-[#111211]/70' : 'bg-ink-muted/60'}`}
                  />
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
