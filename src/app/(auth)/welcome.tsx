import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeScreen } from '@/components/ui/SafeScreen';
import { ShieldCheck } from 'lucide-react-native';
import { HudButton } from '@/components/ui/HudButton';
import { HudCard } from '@/components/ui/HudCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TelemetryProgress } from '@/components/ui/TelemetryProgress';
import { TelemetryStrip } from '@/components/ui/TelemetryStrip';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { APP_CONFIG } from '@/theme/tokens';
import { useThemeColors } from '@/theme/useThemeColors';

export default function WelcomeSplashScreen() {
  const { colors } = useThemeColors();

  return (
    <SafeScreen>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 justify-between px-5 py-4 max-w-[520px] w-full self-center gap-5">
          {/* Orion N5 Masthead */}
          <SectionHeader
            overline="Sistema de Telemetria de Treino"
            rightSlot={<ThemeToggle />}
            title={APP_CONFIG.codename}
            subtitle="Academia, CrossFit, Hyrox & Comunidade em dados reais."
            showLogo
            logoCode="N05"
          />

          {/* Main Visual Showcase */}
          <View className="gap-4">
            <TelemetryStrip
              brandTitle="Módulo Híbrido Ativo"
              brandSubtitle="Força · WOD · Estações Hyrox"
              systemCode="SYS // ORION N05"
              cells={[
                { value: '08.12', label: 'Ciclo Atual' },
                { value: '12', unit: 'd', label: 'Streak' },
                { value: '18.4', unit: 't', label: 'Vol. Semanal' },
              ]}
              footerBigNumber="54"
              footerCaption="Atleta e Personal Trainer integrados com ranking, desafios, fotos e chat."
            />

            {/* Twin Orion N5 Hero Cards: Solid Sage + Solid Orange */}
            <View className="flex-row gap-3">
              <HudCard
                variant="sage"
                showStripes
                code="MOD.01"
                className="flex-1"
                bodyClassName="py-3.5"
              >
                <Text className="font-mono text-[10px] uppercase tracking-[1px] text-ink-on-fill/75">
                  Modalidades v1
                </Text>
                <Text className="font-display text-[36px] leading-[40px] text-ink-on-fill tracking-tighter my-1">
                  04
                </Text>
                <Text className="font-sans-medium text-[12px] text-ink-on-fill leading-tight">
                  Academia, CrossFit, Hyrox e Funcional
                </Text>
              </HudCard>

              <HudCard
                variant="orange"
                showStripes
                code="MOD.02"
                className="flex-1"
                bodyClassName="py-3.5"
              >
                <Text className="font-mono text-[10px] uppercase tracking-[1px] text-ink-on-fill/75">
                  Perfis Ativos
                </Text>
                <Text className="font-display text-[36px] leading-[40px] text-ink-on-fill tracking-tighter my-1">
                  2X
                </Text>
                <Text className="font-sans-medium text-[12px] text-ink-on-fill leading-tight">
                  Atleta próprio & Personal Trainer
                </Text>
              </HudCard>
            </View>

            {/* Phase Progress Strip */}
            <View className="bg-surface border border-hairline rounded-xs p-3.5">
              <TelemetryProgress
                total={5}
                completed={2}
                activeIndex={2}
                leftLabel="FASE 02 // HOME, TREINOS & PERMISSÕES"
                rightLabel="DARK + LIGHT"
              />
            </View>
          </View>

          {/* Bottom Actions */}
          <View className="gap-2.5 pt-1">
            <HudButton
              label="ENTRAR NA CONTA"
              sublabel="Acessar seus treinos, grupos e métricas"
              rightCode="→ 01"
              variant="primary"
              onPress={() => router.push('/(auth)/login')}
            />

            <HudButton
              label="CRIAR NOVA CONTA"
              sublabel="Atleta (4 treinos grátis) ou Personal (5 alunos)"
              rightCode="FREE"
              variant="sage"
              onPress={() =>
                router.push({ pathname: '/(auth)/login', params: { mode: 'register' } })
              }
            />

            <View className="flex-row items-center justify-center gap-1.5 pt-1">
              <ShieldCheck size={12} color={colors.sage} />
              <Text className="font-mono text-[10px] text-ink-muted tracking-wider uppercase">
                ALTERNE DARK / LIGHT NO TOPO PARA COMPARAR OS TEMAS
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeScreen>
  );
}
