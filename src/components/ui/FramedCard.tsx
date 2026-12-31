import React, { type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { ChamferBox, Chevrons, DiagonalStripes } from '@/components/ui/ChamferBox';
import { COLORS } from '@/theme/tokens';

export type FramedCardVariant = 'surface' | 'amber' | 'bone';

interface FramedCardProps {
  children: ReactNode;
  variant?: FramedCardVariant;
  title?: string;
  rightLabel?: string;
  rightSlot?: ReactNode;
  accent?: boolean;
  showChevrons?: boolean;
  className?: string;
  bodyClassName?: string;
}

/**
 * Chamfered HUD card with header strip, diagonal stripes and right label/tag.
 * Supports solid amber (#E8992F) and solid bone (#E8DFCC) fills for visual hierarchy.
 */
export function FramedCard({
  children,
  variant = 'surface',
  title,
  rightLabel,
  rightSlot,
  accent = false,
  showChevrons = false,
  className = '',
  bodyClassName = '',
}: FramedCardProps) {
  const isSolid = variant === 'amber' || variant === 'bone';

  const fill =
    variant === 'amber'
      ? COLORS.amber
      : variant === 'bone'
        ? COLORS.bone
        : COLORS.surface;

  const stroke =
    variant === 'amber'
      ? COLORS.amberLight
      : variant === 'bone'
        ? COLORS.boneLight
        : accent
          ? COLORS.amber
          : COLORS.border;

  const stripeColor = isSolid
    ? COLORS.textOnAmber
    : accent
      ? COLORS.amber
      : COLORS.textSecondary;

  const headerDivider = isSolid ? 'rgba(13, 13, 16, 0.18)' : COLORS.border;
  const headerTextClass = isSolid ? 'text-text-on-amber' : 'text-text';
  const rightLabelClass = isSolid
    ? 'text-text-on-amber/80'
    : accent
      ? 'text-amber-light'
      : 'text-text-secondary';

  const hasHeader = Boolean(title || rightLabel || rightSlot || showChevrons);

  return (
    <ChamferBox
      chamfer={isSolid ? 15 : 12}
      fill={fill}
      stroke={stroke}
      strokeWidth={isSolid ? 1.4 : 1.2}
      className={className}
    >
      {!isSolid && accent && (
        <View className="h-[3px] mx-3" style={{ backgroundColor: COLORS.amber }} />
      )}

      {hasHeader && (
        <View
          style={{ borderBottomWidth: 1, borderBottomColor: headerDivider }}
          className="flex-row flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3.5 py-2.5"
        >
          <View className="flex-row items-center gap-2 flex-1 min-w-[120px]">
            <View className="shrink-0">
              <DiagonalStripes
                color={stripeColor}
                width={44}
                height={9}
                count={7}
              />
            </View>
            {title && (
              <Text
                className={`font-display-semi text-[11px] tracking-[1.2px] uppercase flex-1 min-w-0 ${headerTextClass}`}
              >
                {title}
              </Text>
            )}
          </View>

          <View className="flex-row items-center gap-2 shrink min-w-0">
            {rightLabel && (
              <Text
                className={`font-mono-bold text-[10px] tracking-[1.1px] uppercase shrink min-w-0 ${rightLabelClass}`}
              >
                {rightLabel}
              </Text>
            )}
            {showChevrons && (
              <View className="shrink-0">
                <Chevrons
                  color={isSolid ? COLORS.textOnAmber : COLORS.amber}
                  size={9}
                  count={3}
                />
              </View>
            )}
            {rightSlot}
          </View>
        </View>
      )}

      <View className={`p-4 ${bodyClassName}`}>{children}</View>
    </ChamferBox>
  );
}
