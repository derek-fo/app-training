import React, { useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { User } from 'lucide-react-native';
import { Button, EmptyState, Screen, SectionTitle } from '@/components/ui';
import { useSession } from '@/context/SessionContext';
import { COLORS } from '@/theme/tokens';

export default function ProfileScreen() {
  const { signOut } = useSession();
  const [signingOut, setSigningOut] = useState(false);
  const signingOutRef = useRef(false);

  const handleSignOut = async () => {
    if (signingOutRef.current) return;
    signingOutRef.current = true;
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      signingOutRef.current = false;
      setSigningOut(false);
    }
  };

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-4 gap-5 max-w-[560px] w-full self-center">
          <SectionTitle title="Perfil" />

          <EmptyState
            cardTitle="CONTA LOCAL"
            icon={<User size={20} color={COLORS.amber} />}
            title="Perfil não configurado"
            description="As configurações de conta, descanso padrão e meta semanal ficarão disponíveis aqui nas próximas etapas."
          />

          <Button
            label={signingOut ? 'SAINDO...' : 'SAIR'}
            variant="danger"
            disabled={signingOut}
            onPress={handleSignOut}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}
