import React from 'react';
import { Text, View } from 'react-native';

interface TelemetryProgressProps {
  total: number;
  completed: number;
  activeIndex?: number;
  leftLabel?: string;
  rightLabel?: string;
}

export function TelemetryProgress({
  total,
  completed,
  activeIndex,
  leftLabel,
  rightLabel,
}: TelemetryProgressProps) {
  const segments = Array.from({ length: total }, (_, idx) => {
    if (idx < completed) return 'done';
    if (activeIndex !== undefined && idx === activeIndex) return 'active';
    return 'pending';
  });

  return (
    <View className="gap-2">
      {(leftLabel || rightLabel) && (
        <View className="flex-row items-center justify-between">
          {leftLabel && (
            <Text className="font-mono-medium text-[10px] tracking-[1.4px] text-ink-muted uppercase">
              {leftLabel}
            </Text>
          )}
          {rightLabel && (
            <Text className="font-mono-bold text-[11px] tracking-wider text-ink uppercase">
              {rightLabel}
            </Text>
          )}
        </View>
      )}

      <View className="flex-row gap-1.5 h-2.5">
        {segments.map((state, idx) => (
          <View
            key={idx}
            className={`flex-1 rounded-[1px] ${
              state === 'done'
                ? 'bg-signal'
                : state === 'active'
                  ? 'bg-sage-fill border border-sage-fill-bright'
                  : 'bg-recessed border border-hairline'
            }`}
          />
        ))}
      </View>
    </View>
  );
}
