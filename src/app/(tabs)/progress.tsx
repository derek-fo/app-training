import React from 'react';
import { ScrollView, View } from 'react-native';
import { TrendingUp } from 'lucide-react-native';
import { EmptyState, Screen, SectionTitle } from '@/components/ui';
import { COLORS } from '@/theme/tokens';

export default function ProgressScreen() {
  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-4 gap-5 max-w-[560px] w-full self-center">
          <SectionTitle title="Evolução" />

          <EmptyState
            cardTitle="SEM HISTÓRICO"
            icon={<TrendingUp size={20} color={COLORS.amber} />}
            title="Sem dados de evolução"
            description="Seu histórico de sessões, cargas e progressão por exercício aparecerá aqui após os primeiros treinos."
          />
        </View>
      </ScrollView>
    </Screen>
  );
}
