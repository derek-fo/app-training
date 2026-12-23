import React, { type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { Chevrons } from '@/components/ui/ChamferBox';
import { COLORS } from '@/theme/tokens';

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  rightSlot?: ReactNode;
  size?: 'lg' | 'md';
}

export function SectionTitle({
  title,
  subtitle,
  rightSlot,
  size = 'lg',
}: SectionTitleProps) {
  return (
    <View className="gap-2 pb-3 border-b border-border">
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-row items-center gap-2.5 flex-1">
          <Chevrons color={COLORS.amber} size={size === 'lg' ? 12 : 9} count={2} />
          <Text
            className={`font-display uppercase tracking-[1.2px] text-text flex-1 ${
              size === 'lg' ? 'text-[26px] leading-[30px]' : 'text-[16px] leading-[20px]'
            }`}
          >
            {title}
          </Text>
        </View>
        {rightSlot}
      </View>

      {subtitle && (
        <Text className="font-sans text-[14px] leading-[20px] text-text-secondary">
          {subtitle}
        </Text>
      )}
    </View>
  );
}
