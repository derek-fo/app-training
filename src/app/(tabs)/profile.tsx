import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ShieldCheck } from 'lucide-react-native';
import { HudBadge } from '@/components/ui/HudBadge';
import { HudButton } from '@/components/ui/HudButton';
import { HudCard } from '@/components/ui/HudCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useSession } from '@/context/SessionContext';
import { useThemeColors } from '@/theme/useThemeColors';

export default function ProfilePlaceholderScreen() {
  const { colors } = useThemeColors();
  const { user, canAccessTrainerPanel, isTrainerPending, setDemoPreset } = useSession();

  const activePreset =
    user.role === 'athlete'
      ? 'athlete'
      : isTrainerPending
        ? 'trainer-pending'
        : 'trainer-approved';

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-canvas">
      <ScrollView contentContainerStyle={{ paddingBottom: 28 }}>
        <View className="flex-1 px-5 pt-4 gap-4 max-w-[560px] w-full self-center">
          <SectionHeader
            overline="Atleta · Telemetria"
            rightSlot={<ThemeToggle />}
            title="Perfil & Medalhas"
            subtitle={`${user.name} · ${user.email}`}
          />

          {/* Role & Verification Preview Switcher (Dev Helper) */}
          <HudCard
            variant="carbon"
            code="PERM.DEV"
            label="SIMULAR PERMISSÃO DE CONTA"
            showStripes
            accent="signal"
            rightSlot={
              <HudBadge
                label={
                  canAccessTrainerPanel
                    ? 'CREF APROVADO'
                    : isTrainerPending
                      ? 'CREF EM ANÁLISE'
                      : 'ATLETA'
                }
                tone={canAccessTrainerPanel ? 'solid-sage' : isTrainerPending ? 'signal' : 'neutral'}
              />
            }
          >
            <View className="gap-3">
              <Text className="font-sans text-[12px] leading-[18px] text-ink-muted">
                Alterne o estado da conta para testar como a aba <Text className="text-ink">Treinos</Text> reage
                às permissões (o switcher Atleta/Personal só aparece para Personal com CREF aprovado).
              </Text>

              <View className="gap-2">
                {(
                  [
                    {
                      id: 'athlete',
                      title: 'Usuário Comum (Atleta)',
                      desc: 'Vê apenas Treinos do Atleta — sem painel de Personal.',
                    },
                    {
                      id: 'trainer-pending',
                      title: 'Personal — Documento em Análise',
                      desc: 'Treina como Atleta + aviso de validação CREF pendente.',
                    },
                    {
                      id: 'trainer-approved',
                      title: 'Personal — CREF Verificado',
                      desc: 'Libera o switcher Modo Atleta | Painel Personal em Treinos.',
                    },
                  ] as const
                ).map((item) => {
                  const selected = activePreset === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => setDemoPreset(item.id)}
                      className={`p-3 rounded-xs border flex-row items-center justify-between gap-2 ${
                        selected
                          ? 'bg-sage-fill border-sage-fill-bright'
                          : 'bg-recessed border-hairline'
                      }`}
                    >
                      <View className="flex-1">
                        <Text
                          className={`font-display-semi text-[13px] ${
                            selected ? 'text-ink-on-fill' : 'text-ink'
                          }`}
                        >
                          {item.title}
                        </Text>
                        <Text
                          className={`font-mono text-[10px] mt-0.5 ${
                            selected ? 'text-ink-on-fill/80' : 'text-ink-muted'
                          }`}
                        >
                          {item.desc}
                        </Text>
                      </View>
                      {selected && <ShieldCheck size={16} color={colors.inkOnFill} />}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </HudCard>

          <HudCard
            variant="sage-soft"
            code="PRF.05"
            label="MÉTRICAS · INSÍGNIAS · CONFIGURAÇÕES"
            showStripes
          >
            <View className="gap-3">
              <HudBadge label="PRÓXIMA ETAPA" tone="solid-sage" dot />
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
      </ScrollView>
    </SafeAreaView>
  );
}
