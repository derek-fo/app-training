import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HudBadge } from '@/components/ui/HudBadge';
import { HudButton } from '@/components/ui/HudButton';
import { HudCard } from '@/components/ui/HudCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export default function ProfilePlaceholderScreen() {
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-canvas">
      <View className="flex-1 px-5 pt-4 gap-4 max-w-[560px] w-full self-center">
        <SectionHeader
          overline="Atleta · Telemetria"
          rightSlot={<ThemeToggle />}
          title="Perfil & Medalhas"
          subtitle="Métricas da carreira, insígnias e configurações."
        />

        <HudCard
          variant="sage-soft"
          code="PRF.05"
          label="MÉTRICAS · INSÍGNIAS · CONFIGURAÇÕES"
          showStripes
        >
          <View className="gap-3">
            <HudBadge label="TEMA ESCURO & CLARO ATIVO" tone="solid-sage" dot />
            <Text className="font-sans text-[14px] leading-[20px] text-ink-secondary">
              Aqui entrarão seu histórico de evolução (volume, 1RM, consistência), vitrine de
              medalhas táticas, galeria de check-ins e configurações da conta.
            </Text>
            <HudButton
              label="SAIR PARA SPLASH / AUTH"
              rightCode="LOGOUT"
              variant="secondary"
              onPress={() => router.replace('/')}
            />
          </View>
        </HudCard>
      </View>
    </SafeAreaView>
  );
}
