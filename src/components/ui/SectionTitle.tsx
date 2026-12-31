import React, { type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { Chevrons } from '@/components/ui/ChamferBox';
import { COLORS } from '@/theme/tokens';

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  overline?: string;
  rightSlot?: ReactNode;
  size?: 'lg' | 'md';
}

/**
 * Left-aligned page/section title in Title Case (Chakra Petch bold).
 */
export function SectionTitle({
  title,
  subtitle,
  overline,
  rightSlot,
  size = 'lg',
}: SectionTitleProps) {
  return (
    <View className="gap-1.5">
      {overline && (
        <View className="flex-row items-center gap-2 pb-1.5 border-b border-border/70">
          <Chevrons color={COLORS.amber} size={8} count={2} />
          <Text className="font-mono-medium text-[10px] tracking-[1.3px] text-text-secondary uppercase">
            {overline}
          </Text>
        </View>
      )}

      <View className="flex-row flex-wrap items-end justify-between gap-3">
        <View
          style={{
            flexGrow: 1,
            flexShrink: 1,
            flexBasis: 'auto',
            maxWidth: '100%',
          }}
        >
          <Text
            className={`font-display text-text ${
              size === 'lg'
                ? 'text-[30px] leading-[34px]'
                : 'text-[19px] leading-[23px]'
            }`}
          >
            {title}
          </Text>
          {subtitle && (
            <Text className="font-sans text-[13px] leading-[19px] text-text-secondary mt-1">
              {subtitle}
            </Text>
          )}
        </View>
        {rightSlot}
      </View>
    </View>
  );
}
