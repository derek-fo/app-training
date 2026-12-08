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
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Dumbbell,
  FileText,
  ShieldCheck,
  Upload,
  UserCheck,
} from 'lucide-react-native';
import { HudBadge } from '@/components/ui/HudBadge';
import { HudButton } from '@/components/ui/HudButton';
import { HudCard } from '@/components/ui/HudCard';
import { HudInput } from '@/components/ui/HudInput';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TelemetryProgress } from '@/components/ui/TelemetryProgress';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useSession, type UserRole } from '@/context/SessionContext';
import { useThemeColors } from '@/theme/useThemeColors';

const MODALITIES = [
  { id: 'academia', label: 'ACADEMIA' },
  { id: 'crossfit', label: 'CROSSFIT' },
  { id: 'hyrox', label: 'HYROX' },
  { id: 'funcional', label: 'FUNCIONAL' },
] as const;

export default function RegisterScreen() {
  const { colors } = useThemeColors();
  const { setSessionUser } = useSession();
  const [step, setStep] = useState<1 | 2>(1);

  // Step 1
  const [role, setRole] = useState<UserRole>('athlete');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Step 2
  const [weightKg, setWeightKg] = useState('78');
  const [heightCm, setHeightCm] = useState('178');
  const [selectedModalities, setSelectedModalities] = useState<string[]>([
    'academia',
    'hyrox',
  ]);
  const [crefNumber, setCrefNumber] = useState('');
  const [documentName, setDocumentName] = useState<string | null>(null);
  const [lgpdAccepted, setLgpdAccepted] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleModality = (id: string) => {
    setSelectedModalities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleNextStep = () => {
    setErrorMsg(null);
    if (!name.trim() || !email.trim() || !password.trim()) {
      setErrorMsg('Preencha nome, e-mail e senha para avançar.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('As senhas não conferem.');
      return;
    }
    setStep(2);
  };

  const handleMockDocumentUpload = () => {
    setErrorMsg(null);
    setDocumentName(
      documentName ? null : `CREF_${(name.trim() || 'Personal').replace(/\s+/g, '_')}.pdf`,
    );
  };

  const handleComplete = () => {
    setErrorMsg(null);

    if (role === 'trainer' && (!crefNumber.trim() || !documentName)) {
      setErrorMsg(
        'Para conta Personal, informe seu registro CREF e anexe o documento comprobatório da formação.',
      );
      return;
    }

    setSessionUser({
      name: name.trim() || (role === 'trainer' ? 'Coach Rafael' : 'Lucas Andrade'),
      email: email.trim() || 'usuario@orion.fit',
      role,
      trainerStatus: role === 'trainer' ? 'pending' : 'none',
      crefNumber: role === 'trainer' ? crefNumber.trim() : undefined,
      documentName: role === 'trainer' ? (documentName ?? undefined) : undefined,
    });

    router.replace('/(tabs)');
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
                  onPress={() => {
                    setErrorMsg(null);
                    if (step === 2) {
                      setStep(1);
                    } else {
                      router.back();
                    }
                  }}
                  className="flex-row items-center gap-2 py-1.5 pr-3 active:opacity-70"
                  accessibilityRole="button"
                >
                  <ArrowLeft size={18} color={colors.ink} />
                  <Text className="font-mono-bold text-[11px] tracking-widest text-ink uppercase">
                    {step === 2 ? 'ETAPA 01' : 'VOLTAR'}
                  </Text>
                </Pressable>

                <ThemeToggle />
              </View>

              <SectionHeader
                overline="Registro no Sistema"
                rightMeta={`REG // 0${step}`}
                title={step === 1 ? 'Criar Conta' : 'Calibrar Perfil'}
                subtitle={
                  step === 1
                    ? 'Defina seu tipo de conta (Atleta ou Personal) e credenciais.'
                    : role === 'trainer'
                      ? 'Envie seu documento de formação (CREF) e calibre seu perfil.'
                      : 'Calibre biometria, modalidades e aceite a proteção de dados (LGPD).'
                }
                showLogo
                logoCode="N05"
              />
            </View>

            {/* Phase Switcher & Progress */}
            <View className="gap-4">
              {step === 1 && (
                <View className="flex-row gap-3">
                  <Pressable
                    onPress={() => router.replace('/(auth)/login')}
                    className="flex-1 active:opacity-75"
                  >
                    <View className="flex-row items-center justify-between mb-1.5">
                      <Text className="font-mono-bold text-[11px] uppercase tracking-[1.2px] text-ink-muted">
                        01 // ENTRAR
                      </Text>
                    </View>
                    <View className="h-1.5 w-full bg-hairline" />
                  </Pressable>

                  <View className="flex-1">
                    <View className="flex-row items-center justify-between mb-1.5">
                      <Text className="font-mono-bold text-[11px] uppercase tracking-[1.2px] text-sage">
                        02 // CRIAR CONTA
                      </Text>
                      <View className="w-1.5 h-1.5 rounded-full bg-sage-fill" />
                    </View>
                    <View className="h-1.5 w-full bg-sage-fill" />
                  </View>
                </View>
              )}

              <TelemetryProgress
                total={2}
                completed={step === 1 ? 1 : 2}
                leftLabel={
                  step === 1
                    ? 'ETAPA 01/02 // PERFIL & CREDENCIAIS'
                    : role === 'trainer'
                      ? 'ETAPA 02/02 // CREF, BIOMETRIA & LGPD'
                      : 'ETAPA 02/02 // BIOMETRIA & LGPD'
                }
                rightLabel={step === 1 ? '50%' : '100%'}
              />

              {step === 1 ? (
                <>
                  {/* Role Selector */}
                  <View className="gap-2">
                    <Text className="font-mono-bold text-[10px] tracking-[1.4px] text-ink-secondary uppercase">
                      TIPO DE CONTA
                    </Text>

                    <View className="flex-row gap-2.5">
                      <Pressable
                        onPress={() => setRole('athlete')}
                        className={`flex-1 p-3.5 rounded-xs border gap-2 ${
                          role === 'athlete'
                            ? 'bg-signal border-signal-bright'
                            : 'bg-surface border-hairline'
                        }`}
                      >
                        <View className="flex-row items-center justify-between">
                          <Dumbbell
                            size={18}
                            color={role === 'athlete' ? colors.inkOnFill : colors.signal}
                          />
                          <View
                            className={`px-1.5 py-0.5 rounded-[2px] ${
                              role === 'athlete'
                                ? 'bg-[#111211]'
                                : 'bg-recessed border border-hairline'
                            }`}
                          >
                            <Text
                              className={`font-mono-bold text-[9px] uppercase ${
                                role === 'athlete' ? 'text-[#DCE8DF]' : 'text-ink-muted'
                              }`}
                            >
                              4 TREINOS FREE
                            </Text>
                          </View>
                        </View>
                        <Text
                          className={`font-display text-[16px] uppercase mt-1 ${
                            role === 'athlete' ? 'text-ink-on-fill' : 'text-ink'
                          }`}
                        >
                          ATLETA
                        </Text>
                        <Text
                          className={`font-sans text-[11px] leading-[15px] ${
                            role === 'athlete' ? 'text-ink-on-fill/85' : 'text-ink-muted'
                          }`}
                        >
                          Crie seus treinos, receba fichas de personal e dispute rankings.
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() => setRole('trainer')}
                        className={`flex-1 p-3.5 rounded-xs border gap-2 ${
                          role === 'trainer'
                            ? 'bg-sage-fill border-sage-fill-bright'
                            : 'bg-sage-surface border-sage/40'
                        }`}
                      >
                        <View className="flex-row items-center justify-between">
                          <UserCheck
                            size={18}
                            color={role === 'trainer' ? colors.inkOnFill : colors.sage}
                          />
                          <View
                            className={`px-1.5 py-0.5 rounded-[2px] ${
                              role === 'trainer'
                                ? 'bg-[#111211]'
                                : 'bg-surface border border-sage/50'
                            }`}
                          >
                            <Text
                              className={`font-mono-bold text-[9px] uppercase ${
                                role === 'trainer' ? 'text-[#C8D8CC]' : 'text-sage'
                              }`}
                            >
                              REQUER CREF
                            </Text>
                          </View>
                        </View>
                        <Text
                          className={`font-display text-[16px] uppercase mt-1 ${
                            role === 'trainer' ? 'text-ink-on-fill' : 'text-ink'
                          }`}
                        >
                          PERSONAL
                        </Text>
                        <Text
                          className={`font-sans text-[11px] leading-[15px] ${
                            role === 'trainer' ? 'text-ink-on-fill/85' : 'text-ink-secondary'
                          }`}
                        >
                          Envie treinos para alunos após comprovar formação em Ed. Física.
                        </Text>
                      </Pressable>
                    </View>
                  </View>

                  <HudCard
                    variant="carbon"
                    label={role === 'athlete' ? 'Cadastro de Atleta' : 'Cadastro de Personal Trainer'}
                    code="REG.01"
                    showStripes
                    accent={role === 'athlete' ? 'signal' : 'sage'}
                  >
                    <View className="gap-3.5">
                      <HudInput
                        label="Nome completo"
                        code="USR // 00"
                        value={name}
                        onChangeText={(value) => {
                          setName(value);
                          setErrorMsg(null);
                        }}
                        placeholder="Ex: Lucas Andrade"
                      />

                      <HudInput
                        label="E-mail"
                        code="ID // 01"
                        value={email}
                        onChangeText={(value) => {
                          setEmail(value);
                          setErrorMsg(null);
                        }}
                        placeholder="lucas@exemplo.com"
                        keyboardType="email-address"
                        autoCapitalize="none"
                      />

                      <HudInput
                        label="Senha"
                        code="MIN 8"
                        value={password}
                        onChangeText={(value) => {
                          setPassword(value);
                          setErrorMsg(null);
                        }}
                        placeholder="Crie uma senha forte"
                        isPassword
                      />

                      <HudInput
                        label="Confirmar senha"
                        code="CHECK"
                        value={confirmPassword}
                        onChangeText={(value) => {
                          setConfirmPassword(value);
                          setErrorMsg(null);
                        }}
                        placeholder="Repita a senha"
                        isPassword
                      />

                      {errorMsg && (
                        <View className="bg-signal-soft border border-danger/70 rounded-xs px-3 py-2.5">
                          <Text className="font-mono text-[11px] text-danger">
                            [ERRO] {errorMsg}
                          </Text>
                        </View>
                      )}
                    </View>
                  </HudCard>

                  <HudButton
                    label={role === 'trainer' ? 'AVANÇAR PARA CREF & BIOMETRIA' : 'AVANÇAR PARA BIOMETRIA'}
                    sublabel={
                      role === 'trainer'
                        ? 'Comprovante de formação + dados corporais + LGPD'
                        : 'Peso, altura, modalidades e consentimento LGPD'
                    }
                    rightCode="02 →"
                    variant={role === 'trainer' ? 'sage' : 'primary'}
                    onPress={handleNextStep}
                  />
                </>
              ) : (
                <>
                  {/* Trainer CREF & Document Verification Panel */}
                  {role === 'trainer' && (
                    <HudCard
                      variant="carbon"
                      label="Verificação de Formação"
                      code="CREF.DOC"
                      showStripes
                      accent="signal"
                      rightSlot={<HudBadge label="OBRIGATÓRIO" tone="solid-signal" />}
                    >
                      <View className="gap-3.5">
                        <Text className="font-sans text-[12px] leading-[18px] text-ink-muted">
                          Para liberar o <Text className="text-ink font-sans-medium">Painel Personal</Text>,
                          envie seu registro CREF ou diploma de Educação Física. Enquanto estiver em
                          análise, você já pode treinar normalmente no modo Atleta.
                        </Text>

                        <HudInput
                          label="Número do CREF"
                          code="REGISTRO"
                          value={crefNumber}
                          onChangeText={(value) => {
                            setCrefNumber(value);
                            setErrorMsg(null);
                          }}
                          placeholder="Ex: 018492-G/RS"
                          autoCapitalize="characters"
                        />

                        <Pressable
                          onPress={handleMockDocumentUpload}
                          className={`p-3.5 rounded-xs border flex-row items-center justify-between gap-3 ${
                            documentName
                              ? 'bg-sage-fill border-sage-fill-bright'
                              : 'bg-recessed border-hairline-strong'
                          }`}
                        >
                          <View className="flex-row items-center gap-2.5 flex-1">
                            {documentName ? (
                              <CheckCircle2 size={18} color={colors.inkOnFill} />
                            ) : (
                              <Upload size={18} color={colors.signal} />
                            )}
                            <View className="flex-1">
                              <Text
                                className={`font-mono-bold text-[11px] uppercase ${
                                  documentName ? 'text-ink-on-fill' : 'text-ink'
                                }`}
                              >
                                {documentName ? 'DOCUMENTO ANEXADO' : 'ANEXAR CREF OU DIPLOMA'}
                              </Text>
                              <Text
                                numberOfLines={1}
                                className={`font-mono text-[10px] mt-0.5 ${
                                  documentName ? 'text-ink-on-fill/80' : 'text-ink-muted'
                                }`}
                              >
                                {documentName ?? 'PDF, JPG ou PNG · máx. 10 MB'}
                              </Text>
                            </View>
                          </View>

                          <View
                            className={`px-2 py-1 rounded-[2px] ${
                              documentName ? 'bg-[#111211]' : 'bg-surface border border-hairline'
                            }`}
                          >
                            <FileText
                              size={13}
                              color={documentName ? '#C8D8CC' : colors.inkMuted}
                            />
                          </View>
                        </Pressable>
                      </View>
                    </HudCard>
                  )}

                  {/* Biometrics Panel */}
                  <HudCard
                    variant="sage-soft"
                    label="Parâmetros Biométricos"
                    code="BIO.02"
                    showStripes
                    rightSlot={
                      <HudBadge
                        label={role === 'athlete' ? 'ATLETA' : 'PERSONAL'}
                        tone="solid-sage"
                      />
                    }
                  >
                    <View className="gap-4">
                      <View className="flex-row gap-3">
                        <HudInput
                          label="Peso"
                          unit="KG"
                          value={weightKg}
                          onChangeText={setWeightKg}
                          keyboardType="numeric"
                          containerClassName="flex-1"
                        />
                        <HudInput
                          label="Altura"
                          unit="CM"
                          value={heightCm}
                          onChangeText={setHeightCm}
                          keyboardType="numeric"
                          containerClassName="flex-1"
                        />
                      </View>

                      <View className="gap-2">
                        <Text className="font-mono-bold text-[10px] tracking-[1.4px] text-ink-secondary uppercase">
                          MODALIDADES PRINCIPAIS
                        </Text>
                        <View className="flex-row flex-wrap gap-2">
                          {MODALITIES.map((mod) => {
                            const active = selectedModalities.includes(mod.id);
                            return (
                              <Pressable
                                key={mod.id}
                                onPress={() => toggleModality(mod.id)}
                                className={`px-3 py-2 rounded-xs border flex-row items-center gap-1.5 ${
                                  active
                                    ? 'bg-sage-fill border-sage-fill-bright'
                                    : 'bg-surface border-hairline'
                                }`}
                              >
                                {active && <Check size={12} color={colors.inkOnFill} strokeWidth={3} />}
                                <Text
                                  className={`font-mono-bold text-[11px] tracking-wider uppercase ${
                                    active ? 'text-ink-on-fill' : 'text-ink-secondary'
                                  }`}
                                >
                                  {mod.label}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>
                      </View>
                    </View>
                  </HudCard>

                  {/* Explicit LGPD Consent Panel */}
                  <Pressable
                    onPress={() => setLgpdAccepted((prev) => !prev)}
                    className={`p-4 rounded-xs border flex-row items-start gap-3 ${
                      lgpdAccepted
                        ? 'bg-sage-fill border-sage-fill-bright'
                        : 'bg-surface border-hairline'
                    }`}
                  >
                    <View
                      className={`w-5 h-5 mt-0.5 rounded-[2px] border items-center justify-center ${
                        lgpdAccepted
                          ? 'bg-[#111211] border-[#111211]'
                          : 'bg-recessed border-hairline-strong'
                      }`}
                    >
                      {lgpdAccepted && <Check size={13} color="#C8D8CC" strokeWidth={3} />}
                    </View>

                    <View className="flex-1 gap-1">
                      <View className="flex-row items-center gap-1.5">
                        <ShieldCheck
                          size={13}
                          color={lgpdAccepted ? colors.inkOnFill : colors.sage}
                        />
                        <Text
                          className={`font-mono-bold text-[10px] tracking-widest uppercase ${
                            lgpdAccepted ? 'text-ink-on-fill' : 'text-ink'
                          }`}
                        >
                          CONSENTIMENTO LGPD — DADOS DE SAÚDE
                        </Text>
                      </View>
                      <Text
                        className={`font-sans text-[12px] leading-[17px] ${
                          lgpdAccepted ? 'text-ink-on-fill/85' : 'text-ink-secondary'
                        }`}
                      >
                        Autorizo o armazenamento de peso, altura, métricas de treino e, no caso
                        de Personal, validação confidencial do meu documento de formação.
                      </Text>
                    </View>
                  </Pressable>

                  {errorMsg && (
                    <View className="bg-signal-soft border border-danger/70 rounded-xs px-3 py-2.5">
                      <Text className="font-mono text-[11px] text-danger">
                        [ERRO] {errorMsg}
                      </Text>
                    </View>
                  )}

                  <View className="flex-row gap-2.5">
                    <HudButton
                      label="VOLTAR"
                      variant="secondary"
                      onPress={() => {
                        setErrorMsg(null);
                        setStep(1);
                      }}
                      className="w-[104px]"
                    />
                    <HudButton
                      label={role === 'trainer' ? 'ENVIAR PARA ANÁLISE' : 'CONCLUIR CADASTRO'}
                      rightCode="→ GO"
                      variant="primary"
                      disabled={!lgpdAccepted}
                      className="flex-1"
                      onPress={handleComplete}
                    />
                  </View>
                </>
              )}
            </View>

            {/* Footer */}
            <View className="pt-3 border-t border-hairline flex-row items-center justify-between">
              <Text className="font-mono text-[11px] text-ink-muted uppercase">
                JÁ TEM CONTA?
              </Text>
              <Pressable
                onPress={() => router.replace('/(auth)/login')}
                className="py-1.5 px-3 bg-sage-fill border border-sage-fill-bright rounded-xs active:opacity-75"
              >
                <Text className="font-mono-bold text-[11px] tracking-wider text-ink-on-fill uppercase">
                  FAZER LOGIN →
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
