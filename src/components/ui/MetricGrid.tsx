import React from 'react';
import { Platform, Text, useWindowDimensions, View } from 'react-native';

export interface MetricItem {
  label: string;
  value: string;
  highlight?: boolean;
  accent?: boolean;
}

interface MetricGridProps {
  items: MetricItem[];
  className?: string;
}

/**
 * 2- or 3-column metric grid separated by crisp hairline borders.
 * Wraps cleanly onto multiple rows when system font scale is enlarged.
 */
export function MetricGrid({ items, className = '' }: MetricGridProps) {
  const { fontScale } = useWindowDimensions();
  const nativeScaledMinWidth =
    Platform.OS !== 'web' && fontScale > 1.25
      ? Math.round(76 * fontScale)
      : undefined;

  return (
    <View
      className={`flex-row flex-wrap overflow-hidden border border-border bg-bg/70 ${className}`}
    >
      {items.map((item, idx) => (
        <View
          key={`${item.label}-${idx}`}
          style={{
            marginRight: -1,
            marginBottom: -1,
            ...(nativeScaledMinWidth !== undefined
              ? { minWidth: nativeScaledMinWidth }
              : {}),
          }}
          className="flex-1 min-w-[4.75rem] max-w-full px-3 py-2.5 border-r border-b border-border"
        >
          <Text className="font-mono text-[9px] leading-[13px] tracking-[1px] text-text-secondary uppercase">
            {item.label}
          </Text>
          <Text
            className={`font-mono-bold text-[15px] leading-[20px] mt-1 ${
              item.highlight || item.accent ? 'text-amber-light' : 'text-text'
            }`}
          >
            {item.value}
          </Text>
        </View>
      ))}
    </View>
  );
}
