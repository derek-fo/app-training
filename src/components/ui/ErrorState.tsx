import React from 'react';
import { Text, View } from 'react-native';
import { AlertTriangle, RotateCcw } from 'lucide-react-native';
import { Button } from '@/components/ui/Button';
import { FramedCard } from '@/components/ui/FramedCard';
import { COLORS } from '@/theme/tokens';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  cardTitle?: string;
}

export function ErrorState({
  title = 'Não foi possível carregar',
  message,
  onRetry,
  retryLabel = 'TENTAR NOVAMENTE',
  cardTitle = 'ERRO',
}: ErrorStateProps) {
  return (
    <FramedCard title={cardTitle}>
      <View className="items-start gap-3 py-1">
        <View className="w-11 h-11 bg-surface-elevated border border-error items-center justify-center">
          <AlertTriangle size={20} color={COLORS.error} />
        </View>

        <Text className="font-display text-[18px] leading-[22px] tracking-[1px] text-text uppercase">
          {title}
        </Text>

        <Text className="font-sans text-[14px] leading-[20px] text-text-secondary">
          {message}
        </Text>

        {onRetry && (
          <View className="w-full pt-1">
            <Button
              label={retryLabel}
              variant="primary"
              icon={<RotateCcw size={16} color={COLORS.textOnAmber} />}
              onPress={onRetry}
            />
          </View>
        )}
      </View>
    </FramedCard>
  );
}
