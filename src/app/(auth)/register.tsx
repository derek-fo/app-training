import React, { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, ArrowRight } from 'lucide-react-native';
import { Button, FadeSlideIn, FramedCard, Screen, TextField } from '@/components/ui';
import { APP_INFO } from '@/config/app';
import { useSession } from '@/context/SessionContext';
import { isValidEmail, MIN_PASSWORD_LENGTH } from '@/features/auth/validation';
import { COLORS } from '@/theme/tokens';

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  form?: string;
}

export default function RegisterScreen() {
  const { register } = useSession();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const clearFieldError = (field: keyof FieldErrors) => {
    setErrors((prev) =>
      prev[field] || prev.form ? { ...prev, [field]: undefined, form: undefined } : prev,
    );
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/login');
    }
  };

  const handleSubmit = async () => {
    if (submittingRef.current) return;

    const nextErrors: FieldErrors = {};

    if (!name.trim()) {
      nextErrors.name = 'Informe seu nome.';
    }

    if (!isValidEmail(email)) {
      nextErrors.email = 'Informe um e-mail em formato válido.';
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      nextErrors.password = `A senha deve ter no mínimo ${MIN_PASSWORD_LENGTH} caracteres.`;
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Confirme sua senha.';
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'As senhas não conferem.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setErrors({});
    try {
      const result = await register({ name, email, password });
      if (!result.ok) {
        setErrors({ form: result.error });
      }
    } catch {
      setErrors({
        form: 'Não foi possível criar seu cadastro agora. Tente novamente.',
      });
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
          <View className="flex-1 justify-between px-4 py-4 max-w-[520px] w-full self-center gap-5">
            {/* Top Bar + Solid Header Block */}
            <FadeSlideIn delay={0}>
              <View className="gap-4">
                <View className="flex-row items-center justify-between pb-2 border-b border-border">
                  <Pressable
                    onPress={handleBack}
                    accessibilityRole="button"
                    className="min-h-[48px] flex-row items-center gap-2 pr-4 active:opacity-70"
                  >
                    <ArrowLeft size={18} color={COLORS.text} />
                    <Text className="font-display-semi text-[12px] tracking-[1.4px] text-text uppercase">
                      VOLTAR
                    </Text>
                  </Pressable>

                  <Text className="font-display text-[18px] tracking-[2px] text-amber uppercase">
                    {APP_INFO.name}
                  </Text>
                </View>

                <FramedCard
                  variant="bone"
                  title="CONTA LOCAL"
                  showChevrons
                  bodyClassName="py-4"
                >
                  <Text className="font-display text-[28px] leading-[32px] text-text-on-bone">
                    Criar cadastro
                  </Text>
                  <Text className="font-sans text-[13px] leading-[18px] text-text-on-bone/80 mt-1">
                    Seus dados e treinos ficam salvos localmente neste aparelho.
                  </Text>
                </FramedCard>
              </View>
            </FadeSlideIn>

            {/* Registration Form */}
            <FadeSlideIn delay={60}>
              <FramedCard title="DADOS DA CONTA" rightLabel="CONTA ÚNICA" accent>
              <View className="gap-4">
                <TextField
                  label="Nome"
                  value={name}
                  onChangeText={(value) => {
                    setName(value);
                    clearFieldError('name');
                  }}
                  placeholder="Seu nome"
                  autoCapitalize="words"
                  autoComplete="name"
                  textContentType="name"
                  returnKeyType="next"
                  error={errors.name}
                />

                <TextField
                  label="E-mail"
                  value={email}
                  onChangeText={(value) => {
                    setEmail(value);
                    clearFieldError('email');
                  }}
                  placeholder="seu@email.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  textContentType="emailAddress"
                  returnKeyType="next"
                  error={errors.email}
                />

                <TextField
                  label="Senha"
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    clearFieldError('password');
                  }}
                  placeholder="Mínimo de 8 caracteres"
                  isPassword
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="next"
                  error={errors.password}
                />

                <TextField
                  label="Confirmar senha"
                  value={confirmPassword}
                  onChangeText={(value) => {
                    setConfirmPassword(value);
                    clearFieldError('confirmPassword');
                  }}
                  placeholder="Repita a senha"
                  isPassword
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                  error={errors.confirmPassword}
                />

                {errors.form && (
                  <View className="bg-surface-elevated border border-error px-3 py-2.5">
                    <Text className="font-sans text-[13px] text-error">
                      {errors.form}
                    </Text>
                  </View>
                )}

                <Button
                  label={submitting ? 'CRIANDO CONTA...' : 'CRIAR CADASTRO'}
                  variant="primary"
                  disabled={submitting}
                  rightIcon={
                    <ArrowRight size={17} color={COLORS.textOnAmber} strokeWidth={2.4} />
                  }
                  onPress={handleSubmit}
                />
              </View>
            </FramedCard>
            </FadeSlideIn>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
