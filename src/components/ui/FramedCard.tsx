import React, { type ReactNode } from 'react';
import {
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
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
  style?: StyleProp<ViewStyle>;
  bodyStyle?: StyleProp<ViewStyle>;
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
  style,
  bodyStyle,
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
  const hasTrailing = Boolean(rightLabel || rightSlot || showChevrons);
  const pinRightSlot = Boolean(rightSlot) && !rightLabel && !showChevrons;

  return (
    <ChamferBox
      chamfer={isSolid ? 15 : 12}
      fill={fill}
      stroke={stroke}
      strokeWidth={isSolid ? 1.4 : 1.2}
      style={style}
      className={className}
    >
      {!isSolid && accent && (
        <View
          className="h-[3px] mx-3 shrink-0"
          style={{ backgroundColor: COLORS.amber }}
        />
      )}

      {hasHeader && (
        <View
          style={{ borderBottomWidth: 1, borderBottomColor: headerDivider }}
          className={`shrink-0 flex-row items-center justify-between gap-x-2 gap-y-1 px-3.5 py-2.5 ${
            pinRightSlot ? '' : 'flex-wrap'
          }`}
        >
          <View
            style={
              pinRightSlot
                ? undefined
                : {
                    flexGrow: 1,
                    flexShrink: 1,
                    flexBasis: 'auto',
                    maxWidth: '100%',
                  }
            }
            className={`flex-row flex-wrap items-center gap-x-2 gap-y-1 ${
              pinRightSlot ? 'flex-1 min-w-0' : ''
            }`}
          >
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
                style={{ flexShrink: 1, maxWidth: '100%' }}
                className={`font-display-semi text-[11px] tracking-[1.2px] uppercase ${headerTextClass}`}
              >
                {title}
              </Text>
            )}
          </View>

          {hasTrailing && (
            <View
              style={
                pinRightSlot
                  ? undefined
                  : { flexShrink: 1, maxWidth: '100%' }
              }
              className={`flex-row items-center gap-2 ${
                pinRightSlot ? 'shrink-0' : ''
              }`}
            >
              {rightLabel && (
                <Text
                  style={{ flexShrink: 1, maxWidth: '100%' }}
                  className={`font-mono-bold text-[10px] tracking-[1.1px] uppercase ${rightLabelClass}`}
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
          )}
        </View>
      )}

      <View style={bodyStyle} className={`p-4 ${bodyClassName}`}>
        {children}
      </View>
    </ChamferBox>
  );
}
