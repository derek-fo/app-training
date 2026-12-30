import React, { useCallback, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Eye, LogOut, Mail } from 'lucide-react-native';
import {
  Button,
  ErrorState,
  FadeSlideIn,
  FramedCard,
  MetricGrid,
  Screen,
  SectionTitle,
} from '@/components/ui';
import { useSession } from '@/context/SessionContext';
import { settingsRepository, weeklyGoalRepository } from '@/db/repositories';
import { useNavigationLock } from '@/hooks/useNavigationLock';
import { COLORS } from '@/theme/tokens';

interface ProfileSettingsState {
  defaultRestSeconds: number;
  progressionRepsThreshold: number;
  weeklyGoalDays: number | null;
}

export default function ProfileScreen() {
  const { user, signOut } = useSession();
  const { runNavigation } = useNavigationLock();
  const [signingOut, setSigningOut] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const signingOutRef = useRef(false);
  const [prefs, setPrefs] = useState<ProfileSettingsState>({
    defaultRestSeconds: 90,
    progressionRepsThreshold: 12,
    weeklyGoalDays: null,
  });

  const loadPrefs = useCallback(async () => {
    try {
      const [settings, goal] = await Promise.all([
        settingsRepository.get(),
        weeklyGoalRepository.getGoalEffectiveForWeek(),
      ]);

      setPrefs({
        defaultRestSeconds: settings.defaultRestSeconds,
        progressionRepsThreshold: settings.progressionRepsThreshold,
        weeklyGoalDays: goal?.targetDays ?? null,
      });
      setLoadError(null);
    } catch {
      setLoadError('Não foi possível carregar suas preferências.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPrefs();
    }, [loadPrefs]),
  );

  const handleSignOut = async () => {
    if (signingOutRef.current) return;
    signingOutRef.current = true;
    setSigningOut(true);
    setActionError(null);
    try {
      await signOut();
    } catch {
      setActionError('Não foi possível sair agora. Tente novamente.');
    } finally {
      signingOutRef.current = false;
      setSigningOut(false);
    }
  };

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-4 gap-4 max-w-[560px] w-full self-center">
          <FadeSlideIn delay={0}>
            <SectionTitle overline="CONTA E AJUSTES" title="Perfil" />
          </FadeSlideIn>

          {/* Solid Bone User Block */}
          <FadeSlideIn delay={50}>
            <FramedCard
              variant="bone"
              title="CONTA LOCAL"
              rightLabel="APARELHO"
              showChevrons
            >
              <View className="gap-2">
                <Text
                  numberOfLines={2}
                  className="font-display text-[28px] leading-[32px] text-text-on-bone"
                >
                  {user?.name || 'Usuário'}
                </Text>
                <View className="flex-row items-center gap-2 pt-1.5 border-t border-text-on-bone/20">
                  <Mail size={14} color={COLORS.textOnBone} />
                  <Text
                    numberOfLines={1}
                    className="font-mono text-[12px] text-text-on-bone/85 flex-1"
                  >
                    {user?.email || '—'}
                  </Text>
                </View>
              </View>
            </FramedCard>
          </FadeSlideIn>

          {/* Training Preferences */}
          <FadeSlideIn delay={90}>
            {loadError ? (
              <ErrorState
                cardTitle="PREFERÊNCIAS"
                message={loadError}
                onRetry={() => {
                  setLoadError(null);
                  loadPrefs();
                }}
              />
            ) : (
              <FramedCard
                title="PREFERÊNCIAS"
                rightLabel="PADRÃO"
                accent
              >
                <View className="gap-3">
                  <MetricGrid
                    items={[
                      { label: 'DESCANSO', value: `${prefs.defaultRestSeconds} s` },
                      {
                        label: 'REPS ALVO',
                        value: String(prefs.progressionRepsThreshold),
                        accent: true,
                      },
                      {
                        label: 'META',
                        value:
                          prefs.weeklyGoalDays !== null
                            ? `${prefs.weeklyGoalDays}/SEM`
                            : '—',
                      },
                    ]}
                  />
                  <Text className="font-sans text-[12px] leading-[18px] text-text-secondary">
                    A edição de descanso padrão, reps para sugerir carga e meta semanal entra nas
                    próximas etapas.
                  </Text>
                </View>
              </FramedCard>
            )}
          </FadeSlideIn>

          {/* DEV-only Visual Showcase (Vitrine) */}
          {__DEV__ && (
            <FadeSlideIn delay={130}>
              <FramedCard
                title="REVISÃO VISUAL"
                rightLabel="DEV"
              >
                <View className="gap-3">
                  <Text className="font-sans text-[13px] leading-[18px] text-text-secondary">
                    Tela temporária com dados de exemplo fixos para aprovar o visual das próximas
                    etapas. Não lê nem grava no banco.
                  </Text>
                  <Button
                    label="VITRINE"
                    sublabel="Início preenchido, treino ativo e resumo"
                    variant="primary"
                    icon={<Eye size={17} color={COLORS.textOnAmber} />}
                    onPress={() =>
                      runNavigation(() => router.push('/vitrine'))
                    }
                  />
                </View>
              </FramedCard>
            </FadeSlideIn>
          )}

          {/* Sign Out */}
          <FadeSlideIn delay={160}>
            <View className="gap-3">
              {actionError && (
                <View className="bg-surface-elevated border border-error px-3 py-2.5">
                  <Text className="font-sans text-[13px] text-error">
                    {actionError}
                  </Text>
                </View>
              )}
              <Button
                label={signingOut ? 'SAINDO...' : 'SAIR'}
                variant="danger"
                disabled={signingOut}
                icon={<LogOut size={17} color={COLORS.error} />}
                onPress={handleSignOut}
              />
            </View>
          </FadeSlideIn>
        </View>
      </ScrollView>
    </Screen>
  );
}
