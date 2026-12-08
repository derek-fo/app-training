import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, Send, X } from 'lucide-react-native';
import { HudButton } from '@/components/ui/HudButton';
import type { TrainerStudent, WorkoutTemplate } from '@/data/mockExercises';
import { useThemeColors } from '@/theme/useThemeColors';

interface AssignWorkoutModalProps {
  visible: boolean;
  onClose: () => void;
  students: TrainerStudent[];
  templates: WorkoutTemplate[];
  preselectedStudentId?: string;
  preselectedTemplateId?: string;
  onAssign: (studentId: string, templateTitle: string, dayLabel: string) => void;
}

const DAYS = ['Hoje (08.12)', 'Amanhã (09.12)', 'Quarta (10.12)', 'Sexta (12.12)'] as const;

export function AssignWorkoutModal({
  visible,
  onClose,
  students,
  templates,
  preselectedStudentId,
  preselectedTemplateId,
  onAssign,
}: AssignWorkoutModalProps) {
  const { colors } = useThemeColors();
  const [studentId, setStudentId] = useState(
    preselectedStudentId ?? students[0]?.id ?? '',
  );
  const [templateId, setTemplateId] = useState(
    preselectedTemplateId ?? templates[0]?.id ?? '',
  );
  const [dayLabel, setDayLabel] = useState<string>(DAYS[0]);

  const activeStudentId = preselectedStudentId ?? studentId;
  const activeTemplateId = preselectedTemplateId ?? templateId;

  const handleConfirm = () => {
    const template = templates.find((t) => t.id === activeTemplateId) ?? templates[0];
    if (!template || !activeStudentId) return;
    onAssign(activeStudentId, template.title, dayLabel);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-black/75 justify-end">
        <View className="bg-canvas border-t-2 border-hairline-strong max-h-[85%] w-full max-w-[560px] self-center">
          <View className="flex-row items-center justify-between px-5 py-4 border-b border-hairline bg-surface">
            <View>
              <Text className="font-mono-bold text-[10px] tracking-[1.4px] text-sage uppercase">
                PAINEL PERSONAL // ENVIO
              </Text>
              <Text className="font-display text-[20px] text-ink">
                Enviar Treino ao Aluno
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="p-2 bg-recessed border border-hairline rounded-xs"
            >
              <X size={18} color={colors.ink} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
            {/* Student picker */}
            <View className="gap-2">
              <Text className="font-mono-bold text-[10px] tracking-[1.4px] text-ink-secondary uppercase">
                SELECIONAR ALUNO
              </Text>
              <View className="gap-1.5">
                {students.map((stu) => {
                  const selected = activeStudentId === stu.id;
                  return (
                    <Pressable
                      key={stu.id}
                      onPress={() => setStudentId(stu.id)}
                      className={`p-3 rounded-xs border flex-row items-center justify-between ${
                        selected
                          ? 'bg-sage-fill border-sage-fill-bright'
                          : 'bg-surface border-hairline'
                      }`}
                    >
                      <View>
                        <Text
                          className={`font-display-semi text-[14px] ${
                            selected ? 'text-ink-on-fill' : 'text-ink'
                          }`}
                        >
                          {stu.name}
                        </Text>
                        <Text
                          className={`font-mono text-[10px] ${
                            selected ? 'text-ink-on-fill/75' : 'text-ink-muted'
                          }`}
                        >
                          {stu.focus}
                        </Text>
                      </View>
                      {selected && <Check size={16} color={colors.inkOnFill} strokeWidth={2.5} />}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Template picker */}
            <View className="gap-2">
              <Text className="font-mono-bold text-[10px] tracking-[1.4px] text-ink-secondary uppercase">
                MODELO DE TREINO
              </Text>
              <View className="gap-1.5">
                {templates.map((tpl) => {
                  const selected = activeTemplateId === tpl.id;
                  return (
                    <Pressable
                      key={tpl.id}
                      onPress={() => setTemplateId(tpl.id)}
                      className={`p-3 rounded-xs border flex-row items-center justify-between ${
                        selected
                          ? 'bg-signal border-signal-bright'
                          : 'bg-surface border-hairline'
                      }`}
                    >
                      <View className="flex-1 pr-2">
                        <Text
                          className={`font-display-semi text-[13px] uppercase ${
                            selected ? 'text-ink-on-fill' : 'text-ink'
                          }`}
                        >
                          {tpl.title}
                        </Text>
                        <Text
                          className={`font-mono text-[10px] ${
                            selected ? 'text-ink-on-fill/80' : 'text-ink-muted'
                          }`}
                        >
                          {tpl.formatTag} · {tpl.durationMin} min
                        </Text>
                      </View>
                      {selected && <Check size={16} color={colors.inkOnFill} strokeWidth={2.5} />}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Day picker */}
            <View className="gap-2">
              <Text className="font-mono-bold text-[10px] tracking-[1.4px] text-ink-secondary uppercase">
                AGENDAR PARA
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {DAYS.map((day) => {
                  const selected = dayLabel === day;
                  return (
                    <Pressable
                      key={day}
                      onPress={() => setDayLabel(day)}
                      className={`px-3 py-2 rounded-xs border ${
                        selected
                          ? 'bg-sage-fill border-sage-fill-bright'
                          : 'bg-surface border-hairline'
                      }`}
                    >
                      <Text
                        className={`font-mono-bold text-[10px] uppercase ${
                          selected ? 'text-ink-on-fill' : 'text-ink-secondary'
                        }`}
                      >
                        {day}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <HudButton
              label="CONFIRMAR ENVIO AO ALUNO"
              rightCode="→ SEND"
              variant="primary"
              icon={<Send size={14} color={colors.inkOnFill} />}
              onPress={handleConfirm}
            />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
