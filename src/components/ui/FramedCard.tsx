import React, { type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { ChamferBox, Chevrons, DiagonalStripes } from '@/components/ui/ChamferBox';
import { COLORS } from '@/theme/tokens';

interface FramedCardProps {
  children: ReactNode;
  title?: string;
  rightSlot?: ReactNode;
  accent?: boolean;
  className?: string;
  bodyClassName?: string;
}

/**
 * Decorated HUD card with thin frame lines, chevrons and diagonal stripes.
 * Rule: use at most ONE FramedCard per screen.
 */
export function FramedCard({
  children,
  title,
  rightSlot,
  accent = false,
  className = '',
  bodyClassName = '',
}: FramedCardProps) {
  const borderColor = accent ? COLORS.amber : COLORS.border;

  return (
    <ChamferBox
      chamfer={12}
      fill={COLORS.surface}
      stroke={borderColor}
      strokeWidth={1.2}
      className={className}
    >
      {/* Top thin frame accent line */}
      <View
        className="h-[2px] mx-3"
        style={{ backgroundColor: accent ? COLORS.amber : COLORS.graphite }}
      />

      {title && (
        <View className="flex-row items-center justify-between gap-2 px-4 py-2.5 border-b border-border bg-surface-elevated/60">
          <View className="flex-row items-center gap-2.5 flex-1">
            <DiagonalStripes
              color={accent ? COLORS.amber : COLORS.border}
              width={36}
              height={7}
              count={6}
            />
            <Text
              numberOfLines={1}
              className="font-display-semi text-[12px] tracking-[1.4px] text-text uppercase flex-1"
            >
              {title}
            </Text>
          </View>

          {rightSlot ?? <Chevrons color={accent ? COLORS.amber : COLORS.textSecondary} size={9} count={3} />}
        </View>
      )}

      <View className={`p-4 ${bodyClassName}`}>{children}</View>
    </ChamferBox>
  );
}
