import React from 'react';
import { Text, View } from 'react-native';

type BadgeTone = 'signal' | 'sage' | 'solid-sage' | 'neutral' | 'solid-signal' | 'dark';

interface HudBadgeProps {
  label: string;
  tone?: BadgeTone;
  dot?: boolean;
}

export function HudBadge({ label, tone = 'neutral', dot = false }: HudBadgeProps) {
  const container: Record<BadgeTone, string> = {
    signal: 'bg-signal-soft border-signal/50',
    sage: 'bg-sage-surface border-sage/60',
    'solid-sage': 'bg-sage-fill border-sage-fill-bright',
    neutral: 'bg-recessed border-hairline',
    'solid-signal': 'bg-signal border-signal-bright',
    dark: 'bg-panel-dark border-hairline',
  };

  const text: Record<BadgeTone, string> = {
    signal: 'text-signal-text',
    sage: 'text-sage',
    'solid-sage': 'text-ink-on-fill',
    neutral: 'text-ink-secondary',
    'solid-signal': 'text-ink-on-fill',
    dark: 'text-[#DCE8DF]',
  };

  const dotColor: Record<BadgeTone, string> = {
    signal: 'bg-signal',
    sage: 'bg-sage',
    'solid-sage': 'bg-ink-on-fill',
    neutral: 'bg-ink-muted',
    'solid-signal': 'bg-ink-on-fill',
    dark: 'bg-signal',
  };

  return (
    <View
      className={`flex-row items-center gap-1.5 px-2 py-1 border rounded-[2px] self-start ${container[tone]}`}
    >
      {dot && <View className={`w-1.5 h-1.5 rounded-full ${dotColor[tone]}`} />}
      <Text className={`font-mono-bold text-[10px] tracking-[1.1px] uppercase ${text[tone]}`}>
        {label}
      </Text>
    </View>
  );
}
