import React, { type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { HazardStripes } from '@/components/ui/BrandMark';
import { useThemeColors } from '@/theme/useThemeColors';

export type HudCardVariant = 'carbon' | 'recessed' | 'orange' | 'sage' | 'sage-soft' | 'ghost-orange';

interface HudCardProps {
  children: ReactNode;
  variant?: HudCardVariant;
  code?: string;
  label?: string;
  rightSlot?: ReactNode;
  showStripes?: boolean;
  accent?: 'none' | 'signal' | 'sage';
  className?: string;
  bodyClassName?: string;
}

export function HudCard({
  children,
  variant = 'carbon',
  code,
  label,
  rightSlot,
  showStripes = false,
  accent = 'none',
  className = '',
  bodyClassName = '',
}: HudCardProps) {
  const { colors } = useThemeColors();

  const containerStyles: Record<HudCardVariant, string> = {
    carbon: 'bg-surface border border-hairline',
    recessed: 'bg-recessed border border-hairline',
    orange: 'bg-signal border border-signal-bright',
    sage: 'bg-sage-fill border border-sage-fill-bright',
    'sage-soft': 'bg-sage-surface border border-sage/50',
    'ghost-orange': 'bg-signal-soft border border-signal/50',
  };

  const isSolidFill = variant === 'orange' || variant === 'sage';
  const dividerClass = isSolidFill ? 'border-[#111211]/20' : 'border-hairline';
  const metaTextClass = isSolidFill ? 'text-ink-on-fill/75' : 'text-ink-muted';
  const codeTextClass = isSolidFill
    ? 'text-ink-on-fill'
    : variant === 'sage-soft'
      ? 'text-sage'
      : 'text-signal-text';

  const stripeColor = isSolidFill
    ? colors.inkOnFill
    : variant === 'ghost-orange'
      ? colors.signal
      : variant === 'sage-soft'
        ? colors.sage
        : colors.inkMuted;

  const hasHeader = Boolean(code || label || rightSlot || showStripes);

  return (
    <View className={`rounded-sm overflow-hidden ${containerStyles[variant]} ${className}`}>
      {!isSolidFill && accent !== 'none' && (
        <View
          className={`h-[3px] w-full ${accent === 'signal' ? 'bg-signal' : 'bg-sage-fill'}`}
        />
      )}

      {hasHeader && (
        <View
          className={`flex-row items-center justify-between gap-2.5 px-3.5 py-2 border-b ${dividerClass}`}
        >
          <View className="flex-row items-center gap-2.5 flex-1 overflow-hidden">
            {showStripes && (
              <HazardStripes color={stripeColor} width={44} height={7} count={7} />
            )}
            {label && (
              <Text
                numberOfLines={1}
                className={`font-mono-medium text-[10px] tracking-[1.3px] uppercase flex-1 ${metaTextClass}`}
              >
                {label}
              </Text>
            )}
          </View>

          <View className="flex-row items-center gap-2 shrink-0">
            {code && (
              <Text className={`font-mono-bold text-[10px] tracking-[1.4px] uppercase ${codeTextClass}`}>
                {code}
              </Text>
            )}
            {rightSlot}
          </View>
        </View>
      )}

      <View className={`p-4 ${bodyClassName}`}>{children}</View>
    </View>
  );
}
