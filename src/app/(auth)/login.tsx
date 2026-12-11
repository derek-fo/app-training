import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Dumbbell,
  FileText,
  KeyRound,
  ShieldCheck,
  Upload,
  UserCheck,
} from 'lucide-react-native';
import { HudBadge } from '@/components/ui/HudBadge';
import { HudButton } from '@/components/ui/HudButton';
import { HudCard } from '@/components/ui/HudCard';
import { HudInput } from '@/components/ui/HudInput';
import { SafeScreen } from '@/components/ui/SafeScreen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { AppleIcon, GoogleIcon } from '@/components/ui/SocialIcons';
import { TelemetryProgress } from '@/components/ui/TelemetryProgress';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useSession, type UserRole } from '@/context/SessionContext';
import { useThemeColors } from '@/theme/useThemeColors';

type AuthMode = 'login' | 'register';

const MODALITIES = [
  { id: 'academia', label: 'ACADEMIA' },
  { id: 'crossfit', label: 'CROSSFIT' },
  { id: 'hyrox', label: 'HYROX' },
  { id: 'funcional', label: 'FUNCIONAL' },
] as const;

export default function AuthScreen() {
  const { colors } = useThemeColors();
  const { signIn, setSessionUser } = useSession();
  const params = useLocalSearchParams<{ mode?: string }>();

  const [mode, setMode] = useState<AuthMode>(
    params.mode === 'register' ? 'register' : 'login',
  );
  const [registerStep, setRegisterStep] = useState<1 | 2>(1);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showRecovery, setShowRecovery] = useState(false);
  const [recoverySent, setRecoverySent] = useState(false);

  // Register Step 1 fields
  const [role, setRole] = useState<UserRole>('athlete');
  const [name, setName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Register Step 2 fields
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

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setRegisterStep(1);
    setErrorMsg(null);
    setShowRecovery(false);
  };

  const toggleModality = (id: string) => {
    setSelectedModalities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleLogin = (provider?: 'Google' | 'Apple') => {
    setErrorMsg(null);
    if (!provider && (!loginEmail.trim() || !loginPassword.trim())) {
      setErrorMsg('Preencha e-mail e senha para continuar.');
      return;
    }

    signIn(loginEmail.trim() ? { email: loginEmail.trim() } : undefined);
  };

  const handleNextRegisterStep = () => {
    setErrorMsg(null);
    if (!name.trim() || !regEmail.trim() || !regPassword.trim()) {
      setErrorMsg('Preencha nome, e-mail e senha para avançar.');
      return;
    }
    if (regPassword !== confirmPassword) {
      setErrorMsg('As senhas não conferem.');
      return;
    }
    setRegisterStep(2);
  };

  const handleMockDocumentUpload = () => {
    setErrorMsg(null);
    setDocumentName(
      documentName ? null : `CREF_${(name.trim() || 'Personal').replace(/\s+/g, '_')}.pdf`,
    );
  };

  const handleCompleteRegister = () => {
    setErrorMsg(null);
    if (role === 'trainer' && (!crefNumber.trim() || !documentName)) {
      setErrorMsg(
        'Para conta Personal, informe seu registro CREF e anexe o documento comprobatório da formação.',
      );
      return;
    }

    setSessionUser({
      name: name.trim() || (role === 'trainer' ? 'Coach Rafael' : 'Lucas Andrade'),
      email: regEmail.trim() || 'usuario@orion.fit',
      role,
      trainerStatus: role === 'trainer' ? 'pending' : 'none',
      crefNumber: role === 'trainer' ? crefNumber.trim() : undefined,
      documentName: role === 'trainer' ? (documentName ?? undefined) : undefined,
    });
  };

  const handleBack = () => {
    setErrorMsg(null);
    if (mode === 'register' && registerStep === 2) {
      setRegisterStep(1);
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/welcome');
    }
  };

  const headerTitle =
    mode === 'login'
      ? 'Entrar'
      : registerStep === 1
        ? 'Criar Conta'
        : 'Calibrar Perfil';

  const headerSubtitle =
    mode === 'login'
      ? 'Conecte-se para sincronizar treinos de força, WODs e grupos.'
      : registerStep === 1
        ? 'Defina seu tipo de conta (Atleta ou Personal) e credenciais.'
        : role === 'trainer'
          ? 'Envie seu documento de formação (CREF) e calibre seu perfil.'
          : 'Calibre biometria, modalidades e aceite a proteção de dados (LGPD).';

  return (
    <SafeScreen>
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
            {/* Top Bar + Clean Title Header */}
            <View className="gap-4">
              <View className="flex-row items-center justify-between pb-2.5 border-b border-hairline">
                <Pressable
                  onPress={handleBack}
                  className="flex-row items-center gap-2 py-1.5 pr-3 active:opacity-70"
                  accessibilityRole="button"
                >
                  <ArrowLeft size={18} color={colors.ink} />
                  <Text className="font-mono-bold text-[11px] tracking-widest text-ink uppercase">
                    {mode === 'register' && registerStep === 2 ? 'ETAPA 01' : 'SPLASH'}
                  </Text>
                </Pressable>

                <ThemeToggle />
              </View>

              <SectionHeader
                title={headerTitle}
                subtitle={headerSubtitle}
                showLogo
                logoCode="N05"
              />
            </View>

            {/* In-place Phase-Bar Switcher + Dynamic Form Area */}
            <View className="gap-4">
              {!(mode === 'register' && registerStep === 2) && (
                <View className="flex-row gap-3">
                  <Pressable
                    onPress={() => switchMode('login')}
                    className="flex-1 active:opacity-75"
                  >
                    <View className="flex-row items-center justify-between mb-1.5">
                      <Text
                        className={`font-mono-bold text-[11px] uppercase tracking-[1.2px] ${
                          mode === 'login' ? 'text-signal-text' : 'text-ink-muted'
                        }`}
                      >
                        01 // ENTRAR
                      </Text>
                      {mode === 'login' && (
                        <View className="w-1.5 h-1.5 rounded-full bg-signal" />
                      )}
                    </View>
                    <View
                      className={`h-1.5 w-full ${
                        mode === 'login' ? 'bg-signal' : 'bg-hairline'
                      }`}
                    />
                  </Pressable>

                  <Pressable
                    onPress={() => switchMode('register')}
                    className="flex-1 active:opacity-75"
                  >
                    <View className="flex-row items-center justify-between mb-1.5">
                      <Text
                        className={`font-mono-bold text-[11px] uppercase tracking-[1.2px] ${
                          mode === 'register' ? 'text-sage' : 'text-ink-muted'
                        }`}
                      >
                        02 // CRIAR CONTA
                      </Text>
                      {mode === 'register' && (
                        <View className="w-1.5 h-1.5 rounded-full bg-sage-fill" />
                      )}
                    </View>
                    <View
                      className={`h-1.5 w-full ${
                        mode === 'register' ? 'bg-sage-fill' : 'bg-sage-fill/30'
                      }`}
                    />
                  </Pressable>
                </View>
              )}

              {mode === 'login' ? (
                <>
                  {/* Login Form */}
                  <HudCard variant="carbon" label="Autenticação de Operador" showStripes>
                    <View className="gap-4">
                      <HudInput
                        label="E-mail de Acesso"
                        value={loginEmail}
                        onChangeText={(value) => {
                          setLoginEmail(value);
                          setErrorMsg(null);
                        }}
                        placeholder="voce@exemplo.com"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                      />

                      <HudInput
                        label="Chave de Segurança"
                        value={loginPassword}
                        onChangeText={(value) => {
                          setLoginPassword(value);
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
                                Código enviado para {loginEmail || 'seu e-mail'}.
                              </Text>
                            </View>
                          ) : (
                            <>
                              <Text className="font-sans text-[12px] text-ink-muted">
                                Enviaremos um código de 6 dígitos para redefinir sua senha.
                              </Text>
                              <HudButton
                                label="ENVIAR CÓDIGO"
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

                      <HudButton
                        label="INICIAR SESSÃO"
                        sublabel="Conectar à base de treinos e grupos"
                        rightIcon={
                          <ArrowRight size={17} color={colors.inkOnFill} strokeWidth={2.4} />
                        }
                        variant="primary"
                        onPress={() => handleLogin()}
                      />
                    </View>
                  </HudCard>

                  {/* Social Login */}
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
                        icon={<GoogleIcon size={16} color={colors.ink} />}
                        className="flex-1"
                        onPress={() => handleLogin('Google')}
                      />
                      <HudButton
                        label="APPLE"
                        variant="social"
                        icon={<AppleIcon size={17} color={colors.ink} />}
                        className="flex-1"
                        onPress={() => handleLogin('Apple')}
                      />
                    </View>
                  </View>
                </>
              ) : (
                <>
                  {/* Register Step Indicator */}
                  <TelemetryProgress
                    total={2}
                    completed={registerStep === 1 ? 1 : 2}
                    leftLabel={
                      registerStep === 1
                        ? 'ETAPA 01/02 // PERFIL & CREDENCIAIS'
                        : role === 'trainer'
                          ? 'ETAPA 02/02 // CREF, BIOMETRIA & LGPD'
                          : 'ETAPA 02/02 // BIOMETRIA & LGPD'
                    }
                    rightLabel={registerStep === 1 ? '50%' : '100%'}
                  />

                  {registerStep === 1 ? (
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
                        label={
                          role === 'athlete'
                            ? 'Cadastro de Atleta'
                            : 'Cadastro de Personal Trainer'
                        }
                        showStripes
                        accent={role === 'athlete' ? 'signal' : 'sage'}
                      >
                        <View className="gap-3.5">
                          <HudInput
                            label="Nome completo"
                            value={name}
                            onChangeText={(value) => {
                              setName(value);
                              setErrorMsg(null);
                            }}
                            placeholder="Ex: Lucas Andrade"
                          />

                          <HudInput
                            label="E-mail"
                            value={regEmail}
                            onChangeText={(value) => {
                              setRegEmail(value);
                              setErrorMsg(null);
                            }}
                            placeholder="lucas@exemplo.com"
                            keyboardType="email-address"
                            autoCapitalize="none"
                          />

                          <HudInput
                            label="Senha"
                            value={regPassword}
                            onChangeText={(value) => {
                              setRegPassword(value);
                              setErrorMsg(null);
                            }}
                            placeholder="Crie uma senha forte"
                            isPassword
                          />

                          <HudInput
                            label="Confirmar senha"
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
                        label={
                          role === 'trainer'
                            ? 'AVANÇAR PARA CREF & BIOMETRIA'
                            : 'AVANÇAR PARA BIOMETRIA'
                        }
                        sublabel={
                          role === 'trainer'
                            ? 'Comprovante de formação + dados corporais + LGPD'
                            : 'Peso, altura, modalidades e consentimento LGPD'
                        }
                        rightIcon={
                          <ArrowRight size={17} color={colors.inkOnFill} strokeWidth={2.4} />
                        }
                        variant={role === 'trainer' ? 'sage' : 'primary'}
                        onPress={handleNextRegisterStep}
                      />
                    </>
                  ) : (
                    <>
                      {/* Trainer CREF & Document Upload */}
                      {role === 'trainer' && (
                        <HudCard
                          variant="carbon"
                          label="Verificação de Formação"
                          showStripes
                          accent="signal"
                          rightSlot={<HudBadge label="OBRIGATÓRIO" tone="solid-signal" />}
                        >
                          <View className="gap-3.5">
                            <Text className="font-sans text-[12px] leading-[18px] text-ink-muted">
                              Para liberar o{' '}
                              <Text className="text-ink font-sans-medium">Painel Personal</Text>,
                              envie seu registro CREF ou diploma de Educação Física. Enquanto
                              estiver em análise, você já pode treinar normalmente no modo Atleta.
                            </Text>

                            <HudInput
                              label="Número do CREF"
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
                                    {documentName
                                      ? 'DOCUMENTO ANEXADO'
                                      : 'ANEXAR CREF OU DIPLOMA'}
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
                                  documentName
                                    ? 'bg-[#111211]'
                                    : 'bg-surface border border-hairline'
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

                      {/* Biometrics */}
                      <HudCard
                        variant="sage-soft"
                        label="Parâmetros Biométricos"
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
                                    {active && (
                                      <Check size={12} color={colors.inkOnFill} strokeWidth={3} />
                                    )}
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

                      {/* LGPD */}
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
                            setRegisterStep(1);
                          }}
                          className="w-[104px]"
                        />
                        <HudButton
                          label={role === 'trainer' ? 'ENVIAR PARA ANÁLISE' : 'CONCLUIR CADASTRO'}
                          rightIcon={
                            <ArrowRight size={17} color={colors.inkOnFill} strokeWidth={2.4} />
                          }
                          variant="primary"
                          disabled={!lgpdAccepted}
                          className="flex-1"
                          onPress={handleCompleteRegister}
                        />
                      </View>
                    </>
                  )}
                </>
              )}
            </View>

            {/* Footer */}
            <View className="gap-3 pt-2">
              <View className="pt-3 border-t border-hairline flex-row items-center justify-between">
                <Text className="font-mono text-[11px] text-ink-muted uppercase">
                  {mode === 'login' ? 'PRIMEIRO ACESSO?' : 'JÁ TEM CONTA?'}
                </Text>
                <Pressable
                  onPress={() => switchMode(mode === 'login' ? 'register' : 'login')}
                  className="py-1.5 px-3 bg-sage-fill border border-sage-fill-bright rounded-xs active:opacity-75"
                >
                  <Text className="font-mono-bold text-[11px] tracking-wider text-ink-on-fill uppercase">
                    {mode === 'login' ? 'CRIAR CONTA →' : 'FAZER LOGIN →'}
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
    </SafeScreen>
  );
}
