import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AlertTriangle, ArrowLeft, Check, Lock } from 'lucide-react-native';
import {
  Button,
  Card,
  ErrorState,
  FramedCard,
  Screen,
  SectionTitle,
  TextField,
} from '@/components/ui';
import { exerciseRepository } from '@/db/repositories';
import type { ArmSubgroup, ExerciseType, MuscleGroup } from '@/db/types';
import {
  ARM_SUBGROUP_LABEL,
  EXERCISE_TYPE_OPTIONS,
  MUSCLE_GROUP_LABEL,
  MUSCLE_GROUP_ORDER,
} from '@/features/exercises/labels';
import { COLORS } from '@/theme/tokens';

interface FormErrors {
  name?: string;
  group?: string;
  subgroup?: string;
  form?: string;
}

export default function ExerciseFormScreen() {
  const { id, initialName } = useLocalSearchParams<{
    id?: string;
    initialName?: string;
  }>();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(isEditing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [alreadyUsed, setAlreadyUsed] = useState(false);

  const [name, setName] = useState(initialName ?? '');
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | null>(null);
  const [muscleSubgroup, setMuscleSubgroup] = useState<ArmSubgroup | null>(null);
  const [exerciseType, setExerciseType] = useState<ExerciseType>('carga_reps');
  const [equipment, setEquipment] = useState('');
  const [weightPerDumbbell, setWeightPerDumbbell] = useState(false);

  const [duplicateName, setDuplicateName] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!id) return;
    let active = true;

    (async () => {
      try {
        const [record, used] = await Promise.all([
          exerciseRepository.getById(id),
          exerciseRepository.isUsed(id),
        ]);
        if (!active || !record || !record.isCustom) {
          if (active) router.back();
          return;
        }
        setName(record.name);
        setMuscleGroup(record.muscleGroup);
        setMuscleSubgroup(record.muscleSubgroup);
        setExerciseType(record.exerciseType);
        setEquipment(record.equipment);
        setWeightPerDumbbell(record.weightPerDumbbell);
        setAlreadyUsed(used);
        setLoadError(null);
      } catch {
        if (active) {
          setLoadError('Não foi possível carregar o exercício para edição.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [id, reloadTick]);

  // Live duplicate-name check (accent & case insensitive)
  useEffect(() => {
    let active = true;
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }

    exerciseRepository
      .findByNormalizedName(trimmed, id)
      .then((found) => {
        if (active) {
          setDuplicateName(found ? found.name : null);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [name, id]);

  const visibleDuplicateName = name.trim() ? duplicateName : null;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/exercises');
    }
  };

  const handleSelectGroup = (next: MuscleGroup) => {
    setMuscleGroup(next);
    setErrors((prev) => ({
      ...prev,
      group: undefined,
      subgroup: next !== 'braco' ? undefined : prev.subgroup,
    }));
    if (next !== 'braco') {
      setMuscleSubgroup(null);
    }
  };

  const handleSelectType = (next: ExerciseType) => {
    if (alreadyUsed) return;
    setExerciseType(next);
    if (next !== 'carga_reps') {
      setWeightPerDumbbell(false);
    }
  };

  const handleSave = async () => {
    if (submittingRef.current) return;

    const nextErrors: FormErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Informe o nome do exercício.';
    }
    if (!muscleGroup) {
      nextErrors.group = 'Selecione o grupo muscular.';
    }
    if (muscleGroup === 'braco' && !muscleSubgroup) {
      nextErrors.subgroup = 'Selecione Bíceps ou Tríceps.';
    }

    if (Object.keys(nextErrors).length > 0 || !muscleGroup) {
      setErrors(nextErrors);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setErrors({});
    try {
      const payload = {
        name,
        muscleGroup,
        muscleSubgroup: muscleGroup === 'braco' ? muscleSubgroup : null,
        exerciseType,
        equipment,
        weightPerDumbbell: exerciseType === 'carga_reps' ? weightPerDumbbell : false,
      };

      if (id) {
        await exerciseRepository.update(id, payload);
      } else {
        await exerciseRepository.create(payload);
      }
      // Keep submittingRef/submitting locked while the screen exits to prevent duplicate submits
      handleBack();
    } catch {
      submittingRef.current = false;
      setSubmitting(false);
      setErrors({
        form: 'Não foi possível salvar o exercício. Tente novamente.',
      });
    }
  };

  if (loading) {
    return (
      <Screen edges={['top', 'bottom']}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={COLORS.amber} />
        </View>
      </Screen>
    );
  }

  if (loadError) {
    return (
      <Screen edges={['top', 'bottom']}>
        <View className="px-5 pt-2 gap-4 max-w-[560px] w-full self-center">
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            className="min-h-[48px] flex-row items-center gap-2 self-start"
          >
            <ArrowLeft size={18} color={COLORS.text} />
            <Text className="font-display-semi text-[12px] tracking-[1.4px] text-text uppercase">
              VOLTAR
            </Text>
          </Pressable>
          <ErrorState
            message={loadError}
            onRetry={() => {
              setLoading(true);
              setLoadError(null);
              setReloadTick((v) => v + 1);
            }}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ paddingBottom: 36 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="px-5 pt-2 gap-5 max-w-[560px] w-full self-center">
            {/* Top Bar */}
            <View className="flex-row items-center pb-2 border-b border-border">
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
            </View>

            <SectionTitle
              title={isEditing ? 'Editar exercício' : 'Novo exercício'}
              subtitle="Exercícios próprios ficam salvos no banco local."
            />

            {alreadyUsed && (
              <Card elevated>
                <View className="flex-row items-start gap-2.5">
                  <Lock size={16} color={COLORS.amber} />
                  <Text className="font-sans text-[13px] leading-[19px] text-text-secondary flex-1">
                    Este exercício já foi usado. Tipo e uso de dois halteres ficam
                    travados para não distorcer o histórico.
                  </Text>
                </View>
              </Card>
            )}

            <FramedCard title="DADOS DO EXERCÍCIO" accent>
              <View className="gap-4">
                {/* Name + duplicate warning */}
                <View className="gap-2">
                  <TextField
                    label="Nome"
                    value={name}
                    onChangeText={(value) => {
                      setName(value);
                      if (errors.name) {
                        setErrors((prev) => ({ ...prev, name: undefined }));
                      }
                    }}
                    placeholder="Ex: Supino reto com halteres"
                    autoCapitalize="sentences"
                    error={errors.name}
                  />

                  {visibleDuplicateName && (
                    <View className="bg-surface-elevated border border-amber px-3 py-2.5 flex-row items-center gap-2">
                      <AlertTriangle size={15} color={COLORS.amber} />
                      <Text className="font-sans text-[12px] leading-[17px] text-amber-light flex-1">
                        Já existe um exercício com este nome: &quot;{visibleDuplicateName}&quot;.
                      </Text>
                    </View>
                  )}
                </View>

                {/* Muscle Group */}
                <View className="gap-2">
                  <Text className="font-display-semi text-[11px] tracking-[1.2px] text-text-secondary uppercase">
                    Grupo muscular
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {MUSCLE_GROUP_ORDER.map((group) => {
                      const active = muscleGroup === group;
                      return (
                        <Pressable
                          key={group}
                          onPress={() => handleSelectGroup(group)}
                          accessibilityRole="button"
                          accessibilityState={{ selected: active }}
                          className={`min-h-[48px] px-3.5 justify-center border active:opacity-80 ${
                            active
                              ? 'bg-amber border-amber-light'
                              : errors.group
                                ? 'bg-surface-elevated border-error'
                                : 'bg-surface-elevated border-border'
                          }`}
                        >
                          <Text
                            className={`font-display-semi text-[12px] tracking-[1px] uppercase ${
                              active ? 'text-text-on-amber' : 'text-text'
                            }`}
                          >
                            {MUSCLE_GROUP_LABEL[group]}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  {errors.group && (
                    <Text className="font-sans text-[12px] text-error">
                      {errors.group}
                    </Text>
                  )}
                </View>

                {/* Subgroup — mandatory ONLY for Braço */}
                {muscleGroup === 'braco' && (
                  <View className="gap-2">
                    <Text className="font-display-semi text-[11px] tracking-[1.2px] text-text-secondary uppercase">
                      Subgrupo (obrigatório em Braço)
                    </Text>
                    <View className="flex-row flex-wrap gap-2.5">
                      {(['biceps', 'triceps'] as ArmSubgroup[]).map((sub) => {
                        const active = muscleSubgroup === sub;
                        return (
                          <Pressable
                            key={sub}
                            onPress={() => {
                              setMuscleSubgroup(sub);
                              setErrors((prev) => ({ ...prev, subgroup: undefined }));
                            }}
                            accessibilityRole="button"
                            accessibilityState={{ selected: active }}
                            style={{
                              flexGrow: 1,
                              flexShrink: 1,
                              flexBasis: 'auto',
                              maxWidth: '100%',
                            }}
                            className={`min-h-[48px] px-3 py-1.5 items-center justify-center border active:opacity-80 ${
                              active
                                ? 'bg-amber border-amber-light'
                                : errors.subgroup
                                  ? 'bg-surface-elevated border-error'
                                  : 'bg-surface-elevated border-border'
                            }`}
                          >
                            <Text
                              className={`font-display-semi text-[12px] tracking-[1px] uppercase text-center ${
                                active ? 'text-text-on-amber' : 'text-text'
                              }`}
                            >
                              {ARM_SUBGROUP_LABEL[sub]}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                    {errors.subgroup && (
                      <Text className="font-sans text-[12px] text-error">
                        {errors.subgroup}
                      </Text>
                    )}
                  </View>
                )}

                {/* Exercise Type */}
                <View className="gap-2">
                  <Text className="font-display-semi text-[11px] tracking-[1.2px] text-text-secondary uppercase">
                    Tipo de registro
                  </Text>
                  <View className="gap-2">
                    {EXERCISE_TYPE_OPTIONS.map((opt) => {
                      const active = exerciseType === opt.id;
                      return (
                        <Pressable
                          key={opt.id}
                          disabled={alreadyUsed}
                          onPress={() => handleSelectType(opt.id)}
                          accessibilityRole="button"
                          accessibilityState={{ selected: active, disabled: alreadyUsed }}
                          className={`min-h-[48px] px-3.5 py-2 flex-row items-center justify-between gap-2 border ${
                            active
                              ? 'bg-amber border-amber-light'
                              : 'bg-surface-elevated border-border'
                          } ${alreadyUsed ? 'opacity-50' : 'active:opacity-80'}`}
                        >
                          <Text
                            className={`font-display-semi text-[12px] tracking-[1px] uppercase flex-1 min-w-0 ${
                              active ? 'text-text-on-amber' : 'text-text'
                            }`}
                          >
                            {opt.label}
                          </Text>
                          {active && (
                            <View className="shrink-0">
                              <Check size={16} color={COLORS.textOnAmber} strokeWidth={2.6} />
                            </View>
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* Equipment */}
                <TextField
                  label="Equipamento"
                  value={equipment}
                  onChangeText={setEquipment}
                  placeholder="Ex: Barra, Halteres, Máquina, Polia"
                  autoCapitalize="sentences"
                />

                {/* Weight per dumbbell — ONLY for carga_reps */}
                {exerciseType === 'carga_reps' && (
                  <Pressable
                    disabled={alreadyUsed}
                    onPress={() => setWeightPerDumbbell((prev) => !prev)}
                    accessibilityRole="checkbox"
                    accessibilityState={{
                      checked: weightPerDumbbell,
                      disabled: alreadyUsed,
                    }}
                    className={`min-h-[48px] p-3.5 border flex-row items-center gap-3 ${
                      weightPerDumbbell
                        ? 'bg-surface-elevated border-amber'
                        : 'bg-surface-elevated border-border'
                    } ${alreadyUsed ? 'opacity-50' : 'active:opacity-80'}`}
                  >
                    <View
                      className={`w-5 h-5 border items-center justify-center ${
                        weightPerDumbbell
                          ? 'bg-amber border-amber-light'
                          : 'bg-bg border-border'
                      }`}
                    >
                      {weightPerDumbbell && (
                        <Check size={13} color={COLORS.textOnAmber} strokeWidth={3} />
                      )}
                    </View>
                    <View className="flex-1 gap-0.5">
                      <Text className="font-sans-semi text-[14px] text-text">
                        Usa dois halteres
                      </Text>
                      <Text className="font-sans text-[12px] text-text-secondary">
                        O peso registrado em kg será o de cada halter.
                      </Text>
                    </View>
                  </Pressable>
                )}

                {errors.form && (
                  <View className="bg-surface-elevated border border-error px-3 py-2.5">
                    <Text className="font-sans text-[13px] text-error">
                      {errors.form}
                    </Text>
                  </View>
                )}

                <Button
                  label={
                    submitting
                      ? 'SALVANDO...'
                      : isEditing
                        ? 'SALVAR ALTERAÇÕES'
                        : 'CRIAR EXERCÍCIO'
                  }
                  variant="primary"
                  disabled={submitting}
                  onPress={handleSave}
                />
              </View>
            </FramedCard>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
