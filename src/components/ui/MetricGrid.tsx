import React from 'react';
import { Text, View } from 'react-native';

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
 */
export function MetricGrid({ items, className = '' }: MetricGridProps) {
  return (
    <View className={`flex-row border border-border bg-bg/70 ${className}`}>
      {items.map((item, idx) => (
        <View
          key={`${item.label}-${idx}`}
          className={`flex-1 px-3 py-2.5 ${
            idx > 0 ? 'border-l border-border' : ''
          }`}
        >
          <Text
            numberOfLines={1}
            className="font-mono text-[9px] tracking-[1px] text-text-secondary uppercase"
          >
            {item.label}
          </Text>
          <Text
            numberOfLines={1}
            className={`font-mono-bold text-[15px] mt-1 ${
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
