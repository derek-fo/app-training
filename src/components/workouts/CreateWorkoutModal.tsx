import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, Lock, X } from 'lucide-react-native';
import { HudBadge } from '@/components/ui/HudBadge';
import { HudButton } from '@/components/ui/HudButton';
import { HudCard } from '@/components/ui/HudCard';
import { HudInput } from '@/components/ui/HudInput';
import {
  EXERCISE_CATALOG,
  type WorkoutTemplate,
} from '@/data/mockExercises';
import type { WorkoutModality } from '@/data/mockWorkouts';
import { useThemeColors } from '@/theme/useThemeColors';

interface CreateWorkoutModalProps {
  visible: boolean;
  onClose: () => void;
  currentCount: number;
  maxFreeCount: number;
  mode: 'athlete' | 'trainer';
  onCreate: (workout: WorkoutTemplate) => void;
}

const MODALITIES: { id: WorkoutModality; label: string }[] = [
  { id: 'academia', label: 'ACADEMIA' },
  { id: 'crossfit', label: 'CROSSFIT' },
  { id: 'hyrox', label: 'HYROX' },
  { id: 'funcional', label: 'FUNCIONAL' },
];

const FORMATS = ['FORÇA', 'AMRAP 20’', 'EMOM 16’', 'FOR TIME', 'ESTAÇÕES'] as const;

export function CreateWorkoutModal({
  visible,
  onClose,
  currentCount,
  maxFreeCount,
  mode,
  onCreate,
}: CreateWorkoutModalProps) {
  const { colors } = useThemeColors();
  const [title, setTitle] = useState('');
  const [modality, setModality] = useState<WorkoutModality>('academia');
  const [formatTag, setFormatTag] = useState<string>('FORÇA');
  const [selectedIds, setSelectedIds] = useState<string[]>(['ex-01', 'ex-03']);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const reachedLimit = currentCount >= maxFreeCount;

  const filteredCatalog = useMemo(
    () => EXERCISE_CATALOG.filter((ex) => ex.modality === modality),
    [modality],
  );

  const toggleExercise = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSave = () => {
    if (!title.trim()) {
      setErrorMsg('Informe um nome para o treino.');
      return;
    }
    if (selectedIds.length === 0) {
      setErrorMsg('Selecione pelo menos 1 exercício.');
      return;
    }

    const exercises = selectedIds
      .map((id) => EXERCISE_CATALOG.find((e) => e.id === id))
      .filter((e): e is NonNullable<typeof e> => Boolean(e))
      .map((e) => ({ name: e.name, target: e.defaultTarget }));

    const nextNumber = String(currentCount + 1).padStart(2, '0');
    onCreate({
      id: `custom-${Date.now()}`,
      code: mode === 'trainer' ? `MOD // ${nextNumber}` : `TRN // ${nextNumber}`,
      title: title.trim().toUpperCase(),
      modality,
      formatTag,
      durationMin: Math.max(25, exercises.length * 12),
      source: mode === 'trainer' ? 'trainer-template' : 'personal-own',
      assignedCount: mode === 'trainer' ? 0 : undefined,
      exercises,
    });

    setTitle('');
    setErrorMsg(null);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-black/75 justify-end">
        <View className="bg-canvas border-t-2 border-hairline-strong max-h-[90%] w-full max-w-[560px] self-center">
          {/* Header */}
          <View className="flex-row items-center justify-between px-5 py-4 border-b border-hairline bg-surface">
            <View>
              <Text className="font-mono-bold text-[10px] tracking-[1.4px] text-signal-text uppercase">
                {mode === 'trainer' ? 'BIBLIOTECA PERSONAL' : 'CONSTRUTOR DE TREINO'}
              </Text>
              <Text className="font-display text-[20px] text-ink">
                {reachedLimit ? 'Limite do Plano Free' : mode === 'trainer' ? 'Novo Modelo' : 'Novo Treino'}
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              className="p-2 bg-recessed border border-hairline rounded-xs active:opacity-75"
              accessibilityLabel="Fechar"
            >
              <X size={18} color={colors.ink} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
            {reachedLimit ? (
              <HudCard
                variant="orange"
                code="PLAN.PRO"
                label="UPGRADE FREEMIUM"
                showStripes
              >
                <View className="gap-3">
                  <View className="flex-row items-center gap-2">
                    <Lock size={18} color={colors.inkOnFill} />
                    <Text className="font-display text-[20px] text-ink-on-fill uppercase">
                      {currentCount}/{maxFreeCount} NO PLANO FREE
                    </Text>
                  </View>
                  <Text className="font-sans text-[13px] leading-[19px] text-ink-on-fill/90">
                    {mode === 'trainer'
                      ? 'Você atingiu o limite de 5 modelos no plano gratuito. No Pro você cria modelos, grupos e gerencia alunos ilimitados.'
                      : 'Você atingiu o limite de 4 treinos próprios no plano gratuito. Treinos enviados pelo seu Personal continuam ilimitados — ou ative o Pro para criar sem limite.'}
                  </Text>
                  <HudButton
                    label="ENTENDI · VOLTAR"
                    variant="sage"
                    onPress={onClose}
                  />
                </View>
              </HudCard>
            ) : (
              <>
                <View className="flex-row items-center justify-between">
                  <HudBadge
                    label={`USO FREE: ${currentCount}/${maxFreeCount}`}
                    tone="solid-sage"
                  />
                  <Text className="font-mono text-[10px] text-ink-muted uppercase">
                    ACADEMIA · CROSSFIT · HYROX
                  </Text>
                </View>

                <HudInput
                  label="Nome do treino"
                  code="TITULO"
                  value={title}
                  onChangeText={(value) => {
                    setTitle(value);
                    setErrorMsg(null);
                  }}
                  placeholder="Ex: Ombro & Core ou Hyrox Finisher"
                />

                {/* Modality selector */}
                <View className="gap-2">
                  <Text className="font-mono-bold text-[10px] tracking-[1.4px] text-ink-secondary uppercase">
                    MODALIDADE
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {MODALITIES.map((item) => {
                      const active = modality === item.id;
                      return (
                        <Pressable
                          key={item.id}
                          onPress={() => setModality(item.id)}
                          className={`px-3 py-2 rounded-xs border ${
                            active
                              ? 'bg-signal border-signal-bright'
                              : 'bg-surface border-hairline'
                          }`}
                        >
                          <Text
                            className={`font-mono-bold text-[10px] tracking-wider uppercase ${
                              active ? 'text-ink-on-fill' : 'text-ink-secondary'
                            }`}
                          >
                            {item.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* Format selector */}
                <View className="gap-2">
                  <Text className="font-mono-bold text-[10px] tracking-[1.4px] text-ink-secondary uppercase">
                    FORMATO DO BLOCO
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {FORMATS.map((fmt) => {
                      const active = formatTag === fmt;
                      return (
                        <Pressable
                          key={fmt}
                          onPress={() => setFormatTag(fmt)}
                          className={`px-2.5 py-1.5 rounded-xs border ${
                            active
                              ? 'bg-sage-fill border-sage-fill-bright'
                              : 'bg-surface border-hairline'
                          }`}
                        >
                          <Text
                            className={`font-mono-bold text-[10px] uppercase ${
                              active ? 'text-ink-on-fill' : 'text-ink-secondary'
                            }`}
                          >
                            {fmt}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* Exercise selector */}
                <View className="gap-2">
                  <View className="flex-row items-center justify-between">
                    <Text className="font-mono-bold text-[10px] tracking-[1.4px] text-ink-secondary uppercase">
                      EXERCÍCIOS ({selectedIds.length} SELECIONADOS)
                    </Text>
                    <Text className="font-mono text-[10px] text-sage uppercase">
                      {modality}
                    </Text>
                  </View>

                  <View className="gap-1.5">
                    {filteredCatalog.map((ex) => {
                      const checked = selectedIds.includes(ex.id);
                      return (
                        <Pressable
                          key={ex.id}
                          onPress={() => toggleExercise(ex.id)}
                          className={`flex-row items-center justify-between p-3 rounded-xs border ${
                            checked
                              ? 'bg-sage-surface border-sage'
                              : 'bg-surface border-hairline'
                          }`}
                        >
                          <View className="flex-row items-center gap-2.5 flex-1 pr-2">
                            <View
                              className={`w-5 h-5 rounded-[2px] border items-center justify-center ${
                                checked
                                  ? 'bg-sage-fill border-sage-fill-bright'
                                  : 'bg-recessed border-hairline-strong'
                              }`}
                            >
                              {checked && <Check size={12} color={colors.inkOnFill} strokeWidth={3} />}
                            </View>
                            <View className="flex-1">
                              <Text className="font-sans-medium text-[13px] text-ink">
                                {ex.name}
                              </Text>
                              <Text className="font-mono text-[10px] text-ink-muted">
                                {ex.group} · {ex.defaultTarget}
                              </Text>
                            </View>
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {errorMsg && (
                  <View className="bg-signal-soft border border-danger/70 rounded-xs px-3 py-2">
                    <Text className="font-mono text-[11px] text-danger">
                      [ERRO] {errorMsg}
                    </Text>
                  </View>
                )}

                <HudButton
                  label="SALVAR TREINO"
                  rightCode="→ OK"
                  variant="primary"
                  onPress={handleSave}
                />
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
