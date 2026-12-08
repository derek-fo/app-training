import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HudBadge } from '@/components/ui/HudBadge';
import { HudCard } from '@/components/ui/HudCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export default function WorkoutsPlaceholderScreen() {
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-canvas">
      <View className="flex-1 px-5 pt-4 gap-4 max-w-[560px] w-full self-center">
        <SectionHeader
          overline="Módulo · Fase 02"
          rightSlot={<ThemeToggle compact />}
          title="Treinos"
          subtitle="Meus treinos, fichas do Personal e painel de alunos."
        />

        <HudCard
          code="MOD.02"
          label="MEUS TREINOS · DO PERSONAL · ALUNOS"
          showStripes
          accent="signal"
        >
          <View className="gap-3">
            <HudBadge label="PRÓXIMA ETAPA" tone="solid-signal" dot />
            <Text className="font-sans text-[14px] leading-[20px] text-ink-secondary">
              Aqui ficarão seus treinos próprios (limite 4 no plano Free), fichas enviadas pelo
              seu Personal, catálogo de exercícios (Academia + CrossFit/Hyrox/Funcional) e, para
              contas Personal, a aba de gestão de alunos.
            </Text>
          </View>
        </HudCard>
      </View>
    </SafeAreaView>
  );
}
