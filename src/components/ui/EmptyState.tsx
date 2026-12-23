import React, { type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { FramedCard } from '@/components/ui/FramedCard';

interface EmptyStateProps {
  title: string;
  description: string;
  cardTitle?: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  cardTitle,
  icon,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <FramedCard title={cardTitle}>
      <View className="items-start gap-3 py-2">
        {icon && (
          <View className="w-11 h-11 bg-surface-elevated border border-border items-center justify-center">
            {icon}
          </View>
        )}

        <Text className="font-display text-[18px] leading-[22px] tracking-[1px] text-text uppercase">
          {title}
        </Text>

        <Text className="font-sans text-[14px] leading-[21px] text-text-secondary">
          {description}
        </Text>

        {actionLabel && onAction && (
          <View className="w-full pt-1">
            <Button label={actionLabel} onPress={onAction} />
          </View>
        )}
      </View>
    </FramedCard>
  );
}
