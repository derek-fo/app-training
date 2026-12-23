import React from 'react';
import { ScrollView, View } from 'react-native';
import { Dumbbell } from 'lucide-react-native';
import { EmptyState, Screen, SectionTitle } from '@/components/ui';
import { COLORS } from '@/theme/tokens';

export default function WorkoutsScreen() {
  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-4 gap-5 max-w-[560px] w-full self-center">
          <SectionTitle title="Treinos" />

          <EmptyState
            cardTitle="SEM ROTINAS"
            icon={<Dumbbell size={20} color={COLORS.amber} />}
            title="Nenhuma rotina cadastrada"
            description="Suas rotinas de musculação e exercícios cadastrados serão gerenciados nesta aba nas próximas etapas."
          />
        </View>
      </ScrollView>
    </Screen>
  );
}
