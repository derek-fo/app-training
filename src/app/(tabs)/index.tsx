import React from 'react';
import { ScrollView, View } from 'react-native';
import { Home } from 'lucide-react-native';
import { EmptyState, Screen, SectionTitle } from '@/components/ui';
import { COLORS } from '@/theme/tokens';

export default function HomeScreen() {
  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-4 gap-5 max-w-[560px] w-full self-center">
          <SectionTitle title="Início" />

          <EmptyState
            cardTitle="SEM SESSÕES"
            icon={<Home size={20} color={COLORS.amber} />}
            title="Nenhum treino registrado"
            description="Quando você criar suas rotinas e concluir sessões, o resumo do ciclo e da meta semanal aparecerá aqui."
          />
        </View>
      </ScrollView>
    </Screen>
  );
}
