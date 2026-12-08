import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HudBadge } from '@/components/ui/HudBadge';
import { HudCard } from '@/components/ui/HudCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export default function StartPlaceholderScreen() {
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-canvas">
      <View className="flex-1 px-5 pt-4 gap-4 max-w-[560px] w-full self-center">
        <SectionHeader
          overline="Execução · HUD ao Vivo"
          rightSlot={<ThemeToggle compact />}
          title="Começar Treino"
          subtitle="Força, AMRAP, EMOM, For Time e estações Hyrox."
        />

        <HudCard
          code="HUD.TIMER"
          label="CRONÔMETRO & REGISTRO EM TEMPO REAL"
          showStripes
          accent="signal"
        >
          <View className="gap-3">
            <HudBadge label="PRÓXIMA ETAPA" tone="solid-signal" dot />
            <Text className="font-sans text-[14px] leading-[20px] text-ink-secondary">
              Hub de execução em tempo real com checklist de séries/cargas, cronômetro de descanso,
              timers de WOD/Hyrox em tela cheia e resumo pós-treino com XP e medalhas.
            </Text>
          </View>
        </HudCard>
      </View>
    </SafeAreaView>
  );
}
