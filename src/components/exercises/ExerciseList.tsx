import React, { useMemo, useState, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  SectionList,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ChevronRight, Search, X } from 'lucide-react-native';
import { ExerciseImage } from '@/components/exercises/ExerciseImage';
import { Badge, Card, EmptyState } from '@/components/ui';
import type { ExerciseRecord, MuscleGroup } from '@/db/types';
import { normalizeSearchText } from '@/db/utils';
import {
  ARM_SUBGROUP_LABEL,
  MUSCLE_GROUP_LABEL,
  MUSCLE_GROUP_ORDER,
} from '@/features/exercises/labels';
import { COLORS } from '@/theme/tokens';

interface ExerciseSection {
  key: string;
  title: string;
  data: ExerciseRecord[];
}

export interface ExerciseListProps {
  exercises: ExerciseRecord[];
  onPressExercise: (exercise: ExerciseRecord) => void;
  onCreateExercise?: (initialName?: string) => void;
  renderRightAccessory?: (exercise: ExerciseRecord) => ReactNode;
  isItemSelected?: (exercise: ExerciseRecord) => boolean;
  selectedGroups?: MuscleGroup[];
  onChangeSelectedGroups?: (groups: MuscleGroup[]) => void;
  headerSlot?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function ExerciseList({
  exercises,
  onPressExercise,
  onCreateExercise,
  renderRightAccessory,
  isItemSelected,
  selectedGroups: controlledGroups,
  onChangeSelectedGroups,
  headerSlot,
  emptyTitle = 'Nenhum exercício encontrado',
  emptyDescription = 'Tente outro termo de busca ou cadastre um exercício próprio.',
}: ExerciseListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [internalGroups, setInternalGroups] = useState<MuscleGroup[]>([]);

  const selectedGroups = controlledGroups ?? internalGroups;
  const setSelectedGroups = (
    next: MuscleGroup[] | ((prev: MuscleGroup[]) => MuscleGroup[]),
  ) => {
    const resolved =
      typeof next === 'function' ? next(selectedGroups) : next;
    if (onChangeSelectedGroups) {
      onChangeSelectedGroups(resolved);
    } else {
      setInternalGroups(resolved);
    }
  };

  const normalizedQuery = normalizeSearchText(searchQuery);
  const isSearching = normalizedQuery.length > 0;

  const toggleGroup = (group: MuscleGroup) => {
    setSelectedGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group],
    );
  };

  const sections = useMemo<ExerciseSection[]>(() => {
    // Search looks across ALL groups (name, group, subgroup, equipment) even when group filters are active
    const filtered = isSearching
      ? exercises.filter((ex) => {
          const groupText = MUSCLE_GROUP_LABEL[ex.muscleGroup];
          const subgroupText = ex.muscleSubgroup
            ? ARM_SUBGROUP_LABEL[ex.muscleSubgroup]
            : '';
          const searchable = normalizeSearchText(
            `${ex.name} ${groupText} ${subgroupText} ${ex.equipment}`,
          );
          return searchable.includes(normalizedQuery);
        })
      : selectedGroups.length > 0
        ? exercises.filter((ex) => selectedGroups.includes(ex.muscleGroup))
        : exercises;

    const groupsToShow = isSearching
      ? MUSCLE_GROUP_ORDER
      : selectedGroups.length > 0
        ? MUSCLE_GROUP_ORDER.filter((g) => selectedGroups.includes(g))
        : MUSCLE_GROUP_ORDER;

    const onlyArmSelected =
      !isSearching && selectedGroups.length === 1 && selectedGroups[0] === 'braco';

    const result: ExerciseSection[] = [];

    for (const group of groupsToShow) {
      const groupItems = filtered.filter((ex) => ex.muscleGroup === group);
      if (groupItems.length === 0) continue;

      if (group === 'braco') {
        const biceps = groupItems.filter((ex) => ex.muscleSubgroup === 'biceps');
        const triceps = groupItems.filter((ex) => ex.muscleSubgroup === 'triceps');

        if (biceps.length > 0) {
          result.push({
            key: 'braco-biceps',
            title: onlyArmSelected
              ? ARM_SUBGROUP_LABEL.biceps
              : `${MUSCLE_GROUP_LABEL.braco} — ${ARM_SUBGROUP_LABEL.biceps}`,
            data: biceps,
          });
        }

        if (triceps.length > 0) {
          result.push({
            key: 'braco-triceps',
            title: onlyArmSelected
              ? ARM_SUBGROUP_LABEL.triceps
              : `${MUSCLE_GROUP_LABEL.braco} — ${ARM_SUBGROUP_LABEL.triceps}`,
            data: triceps,
          });
        }
      } else {
        result.push({
          key: group,
          title: MUSCLE_GROUP_LABEL[group],
          data: groupItems,
        });
      }
    }

    return result;
  }, [exercises, isSearching, normalizedQuery, selectedGroups]);

  const listHeader = (
    <View className="gap-3.5 pb-4">
      {headerSlot}

      {/* Search bar */}
      <View className="flex-row items-center bg-surface-elevated border border-border px-3 min-h-[48px] gap-2 overflow-hidden">
        <Search size={17} color={COLORS.textSecondary} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Buscar por nome, grupo ou equipamento..."
          placeholderTextColor={COLORS.textSecondary}
          returnKeyType="search"
          autoCorrect={false}
          style={{ minWidth: 0 }}
          className="flex-1 min-w-0 py-3 font-sans text-[15px] text-text"
        />
        {searchQuery.length > 0 && (
          <Pressable
            onPress={() => setSearchQuery('')}
            accessibilityRole="button"
            accessibilityLabel="Limpar busca"
            className="min-w-[48px] min-h-[48px] -mr-3 items-center justify-center"
          >
            <X size={17} color={COLORS.textSecondary} />
          </Pressable>
        )}
      </View>

      {isSearching && selectedGroups.length > 0 && (
        <Text className="font-sans text-[12px] text-text-secondary">
          A busca procura em todos os grupos musculares.
        </Text>
      )}

      {/* Multi-select group filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
      >
        {MUSCLE_GROUP_ORDER.map((group) => {
          const active = selectedGroups.includes(group);
          return (
            <Pressable
              key={group}
              onPress={() => toggleGroup(group)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              className={`min-h-[48px] px-3.5 justify-center border active:opacity-80 ${
                active
                  ? 'bg-amber border-amber-light'
                  : 'bg-surface border-border'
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

        {selectedGroups.length > 0 && (
          <Pressable
            onPress={() => setSelectedGroups([])}
            accessibilityRole="button"
            className="min-h-[48px] px-3 justify-center border border-border bg-graphite active:opacity-80"
          >
            <Text className="font-display-semi text-[11px] tracking-[1px] text-text-secondary uppercase">
              LIMPAR
            </Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => item.id}
      stickySectionHeadersEnabled={false}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingBottom: 32,
        flexGrow: 1,
      }}
      ListHeaderComponent={listHeader}
      renderSectionHeader={({ section }) => (
        <View className="flex-row items-center justify-between pt-3 pb-2 border-b border-border mb-2.5">
          <Text className="font-display text-[14px] tracking-[1.4px] text-amber uppercase">
            {section.title}
          </Text>
          <View className="px-2 py-0.5 bg-surface-elevated border border-border">
            <Text className="font-mono-bold text-[11px] text-text">
              {String(section.data.length).padStart(2, '0')}
            </Text>
          </View>
        </View>
      )}
      renderItem={({ item }) => {
        const groupLabel =
          item.muscleGroup === 'braco' && item.muscleSubgroup
            ? `${MUSCLE_GROUP_LABEL.braco} · ${ARM_SUBGROUP_LABEL[item.muscleSubgroup]}`
            : MUSCLE_GROUP_LABEL[item.muscleGroup];
        const selected = isItemSelected ? isItemSelected(item) : false;

        return (
          <Pressable
            onPress={() => onPressExercise(item)}
            accessibilityRole="button"
            accessibilityState={isItemSelected ? { selected } : undefined}
            className="mb-2.5 active:opacity-80"
          >
            <Card active={selected} bodyClassName="p-2.5">
              <View className="flex-row items-center gap-3 min-h-[68px]">
                <ExerciseImage
                  relativePath={item.imageUri}
                  muscleGroup={item.muscleGroup}
                  size={68}
                />

                <View className="flex-1 gap-1.5">
                  <Text
                    numberOfLines={2}
                    className="font-sans-semi text-[15px] leading-[20px] text-text"
                  >
                    {item.name}
                  </Text>

                  <View className="flex-row flex-wrap items-center gap-1.5">
                    <Badge label={groupLabel} variant="neutral" />
                    {item.isCustom && <Badge label="Próprio" variant="bone" />}
                  </View>

                  {item.equipment ? (
                    <Text
                      numberOfLines={1}
                      className="font-mono text-[11px] text-text-secondary"
                    >
                      {item.equipment}
                    </Text>
                  ) : null}
                </View>

                {renderRightAccessory ? (
                  renderRightAccessory(item)
                ) : (
                  <ChevronRight size={18} color={COLORS.amber} />
                )}
              </View>
            </Card>
          </Pressable>
        );
      }}
      ListEmptyComponent={
        <View className="pt-2">
          <EmptyState
            cardTitle="SEM RESULTADOS"
            title={emptyTitle}
            description={emptyDescription}
            actionLabel={onCreateExercise ? 'CRIAR EXERCÍCIO' : undefined}
            onAction={
              onCreateExercise
                ? () => onCreateExercise(searchQuery.trim() || undefined)
                : undefined
            }
          />
        </View>
      }
    />
  );
}
