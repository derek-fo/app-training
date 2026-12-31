import React from 'react';
import { Text, View } from 'react-native';

interface NumberedRowProps {
  index: number;
  title: string;
  subtitle?: string;
  detail?: string;
  rightText?: string;
  completed?: boolean;
  isLast?: boolean;
}

/**
 * Compact numbered list row (01, 02, 03) for exercises and workout previews.
 */
export function NumberedRow({
  index,
  title,
  subtitle,
  detail,
  rightText,
  completed = false,
  isLast = false,
}: NumberedRowProps) {
  const code = String(index).padStart(2, '0');
  const trailing = rightText ?? detail;

  return (
    <View
      className={`flex-row flex-wrap items-center justify-between gap-x-2.5 gap-y-1 py-2.5 ${
        isLast ? '' : 'border-b border-border/70'
      }`}
    >
      <View
        style={{
          flexGrow: 1,
          flexShrink: 1,
          flexBasis: 'auto',
          maxWidth: '100%',
        }}
        className="flex-row items-center gap-2.5"
      >
        <View
          className={`px-1.5 py-0.5 shrink-0 ${
            completed ? 'bg-amber' : 'bg-bone'
          }`}
        >
          <Text className="font-mono-bold text-[10px] text-text-on-amber">
            {code}
          </Text>
        </View>
        <View style={{ flexShrink: 1, maxWidth: '100%' }}>
          <Text
            className={`font-sans-medium text-[14px] leading-[18px] ${
              completed ? 'text-text-secondary line-through' : 'text-text'
            }`}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text className="font-sans text-[12px] leading-[16px] text-text-secondary mt-0.5">
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      {trailing ? (
        <Text
          style={{ flexShrink: 1, maxWidth: '100%' }}
          className="font-mono-bold text-[12px] text-amber-light"
        >
          {trailing}
        </Text>
      ) : null}
    </View>
  );
}
