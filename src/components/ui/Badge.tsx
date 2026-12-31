import React from 'react';
import { Text, View } from 'react-native';
import { ChamferBox } from '@/components/ui/ChamferBox';
import { COLORS } from '@/theme/tokens';

export type BadgeVariant = 'neutral' | 'active' | 'amber' | 'bone' | 'dark' | 'error';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

export function Badge({ label, variant = 'neutral' }: BadgeProps) {
  const styles: Record<BadgeVariant, { fill: string; stroke: string; textClass: string }> = {
    neutral: {
      fill: COLORS.graphite,
      stroke: COLORS.border,
      textClass: 'text-text-secondary',
    },
    active: {
      fill: COLORS.amber,
      stroke: COLORS.amberLight,
      textClass: 'text-text-on-amber',
    },
    amber: {
      fill: COLORS.amber,
      stroke: COLORS.amberLight,
      textClass: 'text-text-on-amber',
    },
    bone: {
      fill: COLORS.bone,
      stroke: COLORS.boneLight,
      textClass: 'text-text-on-bone',
    },
    dark: {
      fill: COLORS.bg,
      stroke: COLORS.border,
      textClass: 'text-text',
    },
    error: {
      fill: COLORS.surfaceElevated,
      stroke: COLORS.error,
      textClass: 'text-error',
    },
  };

  const current = styles[variant];

  return (
    <View className="self-start max-w-full">
      <ChamferBox
        chamfer={5}
        fill={current.fill}
        stroke={current.stroke}
        strokeWidth={1}
      >
        <View className="px-2.5 py-1">
          <Text
            className={`font-mono-bold text-[10px] tracking-[1px] uppercase ${current.textClass}`}
          >
            {label}
          </Text>
        </View>
      </ChamferBox>
    </View>
  );
}
