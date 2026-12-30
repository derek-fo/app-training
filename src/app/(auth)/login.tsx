import React, { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowRight, CheckCircle2 } from 'lucide-react-native';
import {
  Button,
  Chevrons,
  FadeSlideIn,
  FramedCard,
  Screen,
  TextField,
} from '@/components/ui';
import { APP_INFO } from '@/config/app';
import { useSession } from '@/context/SessionContext';
import { COLORS } from '@/theme/tokens';

export default function LoginScreen() {
  const { hasAccount, login } = useSession();
  const params = useLocalSearchParams<{ reset?: string }>();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const showResetSuccess = params.reset === '1';

  const handleLogin = async () => {
    if (submittingRef.current) return;

    let valid = true;
    if (!email.trim()) {
      setEmailError('Informe seu e-mail.');
      valid = false;
    } else {
      setEmailError(undefined);
    }

    if (!password) {
      setPasswordError('Informe sua senha.');
      valid = false;
    } else {
      setPasswordError(undefined);
    }

    if (!valid) return;

    submittingRef.current = true;
    setSubmitting(true);
    setFormError(undefined);
    try {
      const result = await login({ email, password });
      if (!result.ok) {
        setPasswordError(result.error);
      }
    } catch {
      setFormError('Não foi possível entrar agora. Tente novamente.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 justify-between px-4 pt-5 pb-4 max-w-[520px] w-full self-center gap-5">
            {/* Brand Hero Block (Solid Amber) */}
            <FadeSlideIn delay={0}>
              <FramedCard
                variant="amber"
                title="TREINO LOCAL"
                showChevrons
                bodyClassName="py-5"
              >
                <View className="gap-2">
                  <Text className="font-display text-[42px] leading-[46px] tracking-[2px] text-text-on-amber uppercase">
                    {APP_INFO.name}
                  </Text>
                  <View className="flex-row items-center justify-between gap-2 pt-1 border-t border-text-on-amber/20">
                    <Text className="font-sans-medium text-[13px] leading-[18px] text-text-on-amber flex-1">
                      Seu diário pessoal de musculação neste aparelho.
                    </Text>
                    <Chevrons color={COLORS.textOnAmber} size={10} count={2} />
                  </View>
                </View>
              </FramedCard>
            </FadeSlideIn>

            {/* Form Container */}
            <FadeSlideIn delay={60}>
              <View className="gap-4">
                {showResetSuccess && (
                  <View className="bg-surface-elevated border border-amber px-3.5 py-3 flex-row items-center gap-2.5">
                    <CheckCircle2 size={18} color={COLORS.amber} />
                    <Text className="font-sans text-[13px] leading-[18px] text-text flex-1">
                      Nova senha salva no aparelho. Entre com sua nova senha.
                    </Text>
                  </View>
                )}

                <FramedCard
                  title="ENTRAR"
                  rightLabel="ACESSO"
                  accent
                >
                  <View className="gap-4">
                    <TextField
                      label="E-mail"
                      value={email}
                      onChangeText={(value) => {
                        setEmail(value);
                        if (emailError) setEmailError(undefined);
                        if (passwordError === 'E-mail ou senha incorretos') {
                          setPasswordError(undefined);
                        }
                      }}
                      placeholder="seu@email.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="email"
                      textContentType="emailAddress"
                      returnKeyType="next"
                      error={emailError}
                    />

                    <TextField
                      label="Senha"
                      value={password}
                      onChangeText={(value) => {
                        setPassword(value);
                        if (passwordError) setPasswordError(undefined);
                      }}
                      placeholder="Sua senha"
                      isPassword
                      autoComplete="password"
                      textContentType="password"
                      returnKeyType="done"
                      onSubmitEditing={handleLogin}
                      error={passwordError}
                    />

                    {hasAccount && (
                      <View className="items-end -my-1">
                        <Pressable
                          onPress={() => router.push('/(auth)/forgot-password')}
                          accessibilityRole="button"
                          className="min-h-[48px] justify-center px-1 active:opacity-75"
                        >
                          <Text className="font-display-semi text-[12px] tracking-[1.2px] text-amber-light uppercase">
                            ESQUECI A SENHA
                          </Text>
                        </Pressable>
                      </View>
                    )}

                    {formError && (
                      <View className="bg-surface-elevated border border-error px-3 py-2.5">
                        <Text className="font-sans text-[13px] text-error">
                          {formError}
                        </Text>
                      </View>
                    )}

                    <Button
                      label={submitting ? 'ENTRANDO...' : 'ENTRAR'}
                      variant="primary"
                      disabled={submitting}
                      rightIcon={
                        <ArrowRight size={17} color={COLORS.textOnAmber} strokeWidth={2.4} />
                      }
                      onPress={handleLogin}
                    />
                  </View>
                </FramedCard>
              </View>
            </FadeSlideIn>

            {/* Footer — Single account per device: hide Criar cadastro if account exists */}
            <FadeSlideIn delay={110}>
              <View className="gap-3 pt-1">
                {!hasAccount && (
                  <Button
                    label="CRIAR CADASTRO"
                    sublabel="Primeira vez neste aparelho"
                    variant="bone"
                    disabled={submitting}
                    rightIcon={
                      <ArrowRight size={17} color={COLORS.textOnBone} strokeWidth={2.4} />
                    }
                    onPress={() => router.push('/(auth)/register')}
                  />
                )}
              </View>
            </FadeSlideIn>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
