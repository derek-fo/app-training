import React from 'react';
import { Stack } from 'expo-router';
import { useSession } from '@/context/SessionContext';
import { COLORS } from '@/theme/tokens';

export const unstable_settings = {
  anchor: 'login',
};

export default function AuthLayout() {
  const { hasAccount } = useSession();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.bg },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Protected guard={!hasAccount}>
        <Stack.Screen name="register" />
      </Stack.Protected>
      <Stack.Protected guard={hasAccount}>
        <Stack.Screen name="forgot-password" />
      </Stack.Protected>
    </Stack>
  );
}
