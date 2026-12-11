import React, { type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { BrandMark } from '@/components/ui/BrandMark';

interface SectionHeaderProps {
  overline?: string;
  rightMeta?: string;
  rightSlot?: ReactNode;
  title?: string;
  subtitle?: string;
  showLogo?: boolean;
  logoCode?: string;
}

/**
 * Top telemetry masthead modeled on the Orion N5 / Mars Expedition board.
 */
export function SectionHeader({
  overline,
  rightMeta,
  rightSlot,
  title,
  subtitle,
  showLogo = false,
  logoCode = 'N05',
}: SectionHeaderProps) {
  const showTopBar = Boolean(overline || rightMeta || rightSlot);

  return (
    <View className="gap-3.5">
      {showTopBar && (
        <View className="flex-row items-center justify-between pb-2.5 border-b border-hairline-strong/60">
          <View className="flex-row items-center gap-2 flex-1 pr-2">
            {overline && (
              <>
                <View className="w-2 h-2 rounded-full bg-sage-fill border border-sage" />
                <Text
                  numberOfLines={1}
                  className="font-mono-medium text-[10px] uppercase tracking-[1.7px] text-ink-secondary"
                >
                  {overline}
                </Text>
              </>
            )}
          </View>

          <View className="flex-row items-center gap-2.5">
            {rightMeta && (
              <Text className="font-mono text-[10px] uppercase tracking-[1.4px] text-ink-muted">
                {rightMeta}
              </Text>
            )}
            {rightSlot}
          </View>
        </View>
      )}

      {title && (
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1">
            <Text className="font-display text-[32px] leading-[36px] text-ink tracking-tight">
              {title}
            </Text>
            {subtitle && (
              <Text className="font-sans-medium text-[14px] leading-[20px] text-ink-muted mt-1">
                {subtitle}
              </Text>
            )}
          </View>
          {showLogo && (
            <View className="pt-1">
              <BrandMark size={28} showCode code={logoCode} />
            </View>
          )}
        </View>
      )}
    </View>
  );
}
