import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HudBadge } from '@/components/ui/HudBadge';
import { HudCard } from '@/components/ui/HudCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export default function GroupsPlaceholderScreen() {
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-canvas">
      <View className="flex-1 px-5 pt-4 gap-4 max-w-[560px] w-full self-center">
        <SectionHeader
          overline="Comunidade · Fase 04"
          rightSlot={<ThemeToggle compact />}
          title="Grupos"
          subtitle="Feed com fotos, ranking, desafios e chat."
        />

        <HudCard
          variant="sage-soft"
          code="SOC.04"
          label="RANKING · DESAFIOS · FEED · CHAT"
          showStripes
        >
          <View className="gap-3">
            <HudBadge label="PRÓXIMA ETAPA" tone="solid-sage" dot />
            <Text className="font-sans text-[14px] leading-[20px] text-ink-secondary">
              Grupos de treino e turmas de Personal com ranking semanal, desafios coletivos, feed
              de check-ins com foto + overlay de telemetria e chat em tempo real.
            </Text>
          </View>
        </HudCard>
      </View>
    </SafeAreaView>
  );
}
