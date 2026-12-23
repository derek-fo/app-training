import React, { type ReactNode } from 'react';
import { View } from 'react-native';
import { ChamferBox } from '@/components/ui/ChamferBox';
import { COLORS } from '@/theme/tokens';

interface CardProps {
  children: ReactNode;
  elevated?: boolean;
  active?: boolean;
  className?: string;
  bodyClassName?: string;
}

/**
 * Simple chamfered card optimized for lists and daily readability.
 */
export function Card({
  children,
  elevated = false,
  active = false,
  className = '',
  bodyClassName = '',
}: CardProps) {
  return (
    <ChamferBox
      chamfer={8}
      fill={elevated ? COLORS.surfaceElevated : COLORS.surface}
      stroke={active ? COLORS.amber : COLORS.border}
      strokeWidth={1}
      className={className}
    >
      <View className={`p-4 ${bodyClassName}`}>{children}</View>
    </ChamferBox>
  );
}
