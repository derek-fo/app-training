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
import { ArrowLeft, Check, Mail, ShieldAlert } from 'lucide-react-native';
import { Button, FadeSlideIn, FramedCard, Screen, SectionTitle, TextField } from '@/components/ui';
import { APP_INFO } from '@/config/app';
import { useSession } from '@/context/SessionContext';
import { MIN_PASSWORD_LENGTH } from '@/features/auth/validation';
import { COLORS } from '@/theme/tokens';

interface FieldErrors {
  newPassword?: string;
  confirmPassword?: string;
  confirmed?: string;
  form?: string;
}

export default function ForgotPasswordScreen() {
  const { accountEmail, resetPassword } = useSession();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const clearError = (field: keyof FieldErrors) => {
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

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      nextErrors.newPassword = `A nova senha deve ter no mínimo ${MIN_PASSWORD_LENGTH} caracteres.`;
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Confirme a nova senha.';
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'As senhas não conferem.';
    }

    if (!confirmed) {
      nextErrors.confirmed = 'Confirme que deseja redefinir a senha neste aparelho.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setErrors({});
    try {
      const result = await resetPassword({ newPassword });
      if (!result.ok) {
        submittingRef.current = false;
        setSubmitting(false);
        setErrors({ form: result.error });
        return;
      }
      if (router.canGoBack()) {
        router.dismissTo({ pathname: '/(auth)/login', params: { reset: '1' } });
      } else {
        router.replace({ pathname: '/(auth)/login', params: { reset: '1' } });
      }
    } catch {
      submittingRef.current = false;
      setSubmitting(false);
      setErrors({
        form: 'Não foi possível salvar a nova senha agora. Tente novamente.',
      });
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
          <View className="flex-1 justify-between px-4 py-4 max-w-[520px] w-full self-center gap-4">
            {/* Top Bar + Header */}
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

                <SectionTitle
                  overline="RECUPERAÇÃO LOCAL"
                  title="Esqueci a senha"
                  subtitle="Defina uma nova senha direto neste aparelho."
                />
              </View>
            </FadeSlideIn>

            {/* Local-only Notice + Account Email (Solid Bone Block) */}
            <FadeSlideIn delay={50}>
              <FramedCard
                variant="bone"
                title="SEM ENVIO DE E-MAIL"
                rightLabel="100% LOCAL"
                showChevrons
              >
                <View className="gap-3">
                  <View className="flex-row items-start gap-3">
                    <ShieldAlert size={20} color={COLORS.textOnBone} />
                    <Text className="font-sans text-[13px] leading-[19px] text-text-on-bone flex-1">
                      Este app funciona sem servidor. Você pode criar uma nova senha agora após
                      confirmar abaixo. Nenhum treino ou dado salvo será apagado.
                    </Text>
                  </View>

                  {accountEmail && (
                    <View className="pt-2.5 border-t border-text-on-bone/20 gap-1">
                      <Text className="font-display-semi text-[10px] tracking-[1.2px] text-text-on-bone/75 uppercase">
                        E-MAIL DA CONTA LOCAL
                      </Text>
                      <View className="flex-row items-center gap-2">
                        <Mail size={14} color={COLORS.textOnBone} />
                        <Text className="font-mono-bold text-[13px] text-text-on-bone flex-1">
                          {accountEmail}
                        </Text>
                      </View>
                    </View>
                  )}
                </View>
              </FramedCard>
            </FadeSlideIn>

            {/* New Password Form */}
            <FadeSlideIn delay={100}>
              <FramedCard title="NOVA SENHA" rightLabel="ACESSO" accent>
              <View className="gap-4">
                <TextField
                  label="Nova senha"
                  value={newPassword}
                  onChangeText={(value) => {
                    setNewPassword(value);
                    clearError('newPassword');
                  }}
                  placeholder="Mínimo de 8 caracteres"
                  isPassword
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="next"
                  error={errors.newPassword}
                />

                <TextField
                  label="Confirmar nova senha"
                  value={confirmPassword}
                  onChangeText={(value) => {
                    setConfirmPassword(value);
                    clearError('confirmPassword');
                  }}
                  placeholder="Repita a nova senha"
                  isPassword
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="done"
                  error={errors.confirmPassword}
                />

                {/* Explicit Confirmation Checkbox */}
                <View className="gap-1.5">
                  <Pressable
                    onPress={() => {
                      setConfirmed((prev) => !prev);
                      clearError('confirmed');
                    }}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: confirmed }}
                    className={`min-h-[48px] p-3 border flex-row items-center gap-3 active:opacity-80 ${
                      confirmed
                        ? 'bg-surface-elevated border-amber'
                        : errors.confirmed
                          ? 'bg-surface-elevated border-error'
                          : 'bg-surface-elevated border-border'
                    }`}
                  >
                    <View
                      className={`w-5 h-5 border items-center justify-center ${
                        confirmed
                          ? 'bg-amber border-amber-light'
                          : 'bg-bg border-border'
                      }`}
                    >
                      {confirmed && (
                        <Check size={13} color={COLORS.textOnAmber} strokeWidth={3} />
                      )}
                    </View>
                    <Text className="font-sans text-[13px] leading-[18px] text-text flex-1">
                      Confirmo que desejo redefinir a senha da conta neste aparelho.
                    </Text>
                  </Pressable>

                  {errors.confirmed && (
                    <Text className="font-sans text-[12px] text-error">
                      {errors.confirmed}
                    </Text>
                  )}
                </View>

                {errors.form && (
                  <View className="bg-surface-elevated border border-error px-3 py-2.5">
                    <Text className="font-sans text-[13px] text-error">
                      {errors.form}
                    </Text>
                  </View>
                )}

                <Button
                  label={submitting ? 'SALVANDO...' : 'SALVAR NOVA SENHA'}
                  variant="primary"
                  disabled={submitting}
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
