import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react-native';
import { HudButton } from '@/components/ui/HudButton';
import { HudCard } from '@/components/ui/HudCard';
import { HudInput } from '@/components/ui/HudInput';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useThemeColors } from '@/theme/useThemeColors';

export default function LoginScreen() {
  const { colors } = useThemeColors();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showRecovery, setShowRecovery] = useState(false);
  const [recoverySent, setRecoverySent] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = (provider?: 'Google' | 'Apple') => {
    setErrorMsg(null);
    if (!provider && (!email.trim() || !password.trim())) {
      setErrorMsg('Preencha e-mail e senha para continuar.');
      return;
    }

    setStatusMessage(
      provider
        ? `Login com ${provider} pronto para integração com Supabase Auth.`
        : `Credenciais validadas localmente para ${email.trim()}.`,
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 justify-between px-5 py-4 max-w-[520px] w-full self-center gap-5">
            {/* Top Bar */}
            <View className="gap-4">
              <View className="flex-row items-center justify-between">
                <Pressable
                  onPress={() => router.back()}
                  className="flex-row items-center gap-2 py-1.5 pr-3 active:opacity-70"
                  accessibilityRole="button"
                >
                  <ArrowLeft size={18} color={colors.ink} />
                  <Text className="font-mono-bold text-[11px] tracking-widest text-ink uppercase">
                    SPLASH
                  </Text>
                </Pressable>

                <ThemeToggle />
              </View>

              <SectionHeader
                overline="Identificação de Acesso"
                rightMeta="AUTH // 01"
                title="Entrar"
                subtitle="Conecte-se para sincronizar treinos de força, WODs e grupos."
                showLogo
                logoCode="N05"
              />
            </View>

            {/* Phase-Bar Dual Mode Switcher */}
            <View className="gap-4">
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <View className="flex-row items-center justify-between mb-1.5">
                    <Text className="font-mono-bold text-[11px] uppercase tracking-[1.2px] text-signal-text">
                      01 // ENTRAR
                    </Text>
                    <View className="w-1.5 h-1.5 rounded-full bg-signal" />
                  </View>
                  <View className="h-1.5 w-full bg-signal" />
                </View>

                <Pressable
                  onPress={() => router.replace('/(auth)/register')}
                  className="flex-1 active:opacity-75"
                >
                  <View className="flex-row items-center justify-between mb-1.5">
                    <Text className="font-mono-bold text-[11px] uppercase tracking-[1.2px] text-sage">
                      02 // CRIAR CONTA
                    </Text>
                    <View className="w-1.5 h-1.5 rounded-full bg-sage-fill" />
                  </View>
                  <View className="h-1.5 w-full bg-sage-fill/40" />
                </Pressable>
              </View>

              {/* Credentials Panel */}
              <HudCard
                variant="carbon"
                label="Autenticação de Operador"
                code="AUTH.01"
                showStripes
              >
                <View className="gap-4">
                  <HudInput
                    label="E-mail de Acesso"
                    code="ID // 01"
                    value={email}
                    onChangeText={(value) => {
                      setEmail(value);
                      setErrorMsg(null);
                    }}
                    placeholder="voce@exemplo.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />

                  <HudInput
                    label="Chave de Segurança"
                    code="KEY // 02"
                    value={password}
                    onChangeText={(value) => {
                      setPassword(value);
                      setErrorMsg(null);
                    }}
                    placeholder="Sua senha"
                    isPassword
                  />

                  <View className="flex-row items-center justify-end">
                    <Pressable
                      onPress={() => {
                        setShowRecovery((prev) => !prev);
                        setRecoverySent(false);
                      }}
                      className="py-1 active:opacity-70"
                    >
                      <Text className="font-mono-bold text-[11px] tracking-wider text-sage uppercase">
                        {showRecovery ? 'FECHAR RECUPERAÇÃO' : 'ESQUECI MINHA SENHA'}
                      </Text>
                    </Pressable>
                  </View>

                  {showRecovery && (
                    <View className="bg-sage-surface border border-sage/60 p-3.5 rounded-xs gap-3">
                      <View className="flex-row items-center gap-2">
                        <KeyRound size={14} color={colors.sage} />
                        <Text className="font-mono-bold text-[10px] tracking-widest text-ink uppercase">
                          RECUPERAÇÃO POR CÓDIGO
                        </Text>
                      </View>
                      {recoverySent ? (
                        <View className="flex-row items-center gap-2">
                          <CheckCircle2 size={15} color={colors.success} />
                          <Text className="font-sans text-[12px] text-ink-secondary flex-1">
                            Código enviado para {email || 'seu e-mail'}.
                          </Text>
                        </View>
                      ) : (
                        <>
                          <Text className="font-sans text-[12px] text-ink-muted">
                            Enviaremos um código de 6 dígitos para redefinir sua senha.
                          </Text>
                          <HudButton
                            label="ENVIAR CÓDIGO"
                            rightCode="MAIL"
                            variant="sage"
                            onPress={() => setRecoverySent(true)}
                          />
                        </>
                      )}
                    </View>
                  )}

                  {errorMsg && (
                    <View className="bg-signal-soft border border-danger/70 rounded-xs px-3 py-2.5">
                      <Text className="font-mono text-[11px] text-danger">
                        [ERRO] {errorMsg}
                      </Text>
                    </View>
                  )}

                  {statusMessage && (
                    <View className="bg-sage-fill border border-sage-fill-bright rounded-xs px-3 py-2.5 flex-row items-center gap-2">
                      <CheckCircle2 size={15} color={colors.inkOnFill} />
                      <Text className="font-mono text-[11px] text-ink-on-fill flex-1">
                        {statusMessage}
                      </Text>
                    </View>
                  )}

                  <HudButton
                    label="INICIAR SESSÃO"
                    sublabel="Conectar à base de treinos e grupos"
                    rightCode="→ N05"
                    variant="primary"
                    onPress={() => handleLogin()}
                  />
                </View>
              </HudCard>

              {/* Social Login (Google & Apple) */}
              <View className="gap-2.5">
                <View className="flex-row items-center gap-3">
                  <View className="flex-1 h-[1px] bg-hairline" />
                  <Text className="font-mono text-[10px] tracking-[1.5px] text-ink-muted uppercase">
                    OU CONTINUE COM
                  </Text>
                  <View className="flex-1 h-[1px] bg-hairline" />
                </View>

                <View className="flex-row gap-2.5">
                  <HudButton
                    label="GOOGLE"
                    variant="social"
                    className="flex-1"
                    onPress={() => handleLogin('Google')}
                  />
                  <HudButton
                    label="APPLE"
                    variant="social"
                    className="flex-1"
                    onPress={() => handleLogin('Apple')}
                  />
                </View>
              </View>
            </View>

            {/* Footer */}
            <View className="gap-3 pt-2">
              <View className="pt-3 border-t border-hairline flex-row items-center justify-between">
                <Text className="font-mono text-[11px] text-ink-muted uppercase">
                  PRIMEIRO ACESSO?
                </Text>
                <Pressable
                  onPress={() => router.replace('/(auth)/register')}
                  className="py-1.5 px-3 bg-sage-fill border border-sage-fill-bright rounded-xs active:opacity-75"
                >
                  <Text className="font-mono-bold text-[11px] tracking-wider text-ink-on-fill uppercase">
                    CRIAR CONTA →
                  </Text>
                </Pressable>
              </View>

              <View className="flex-row items-center justify-center gap-2">
                <ShieldCheck size={13} color={colors.sage} />
                <Text className="font-mono text-[10px] text-ink-muted tracking-[1px] uppercase">
                  LGPD READY // DADOS DE SAÚDE PROTEGIDOS
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
