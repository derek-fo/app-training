import React from 'react';
import { Stack } from 'expo-router';
import { COLORS } from '@/theme/tokens';

export default function WorkoutsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.bg },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="builder" />
      <Stack.Screen name="archived" />
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
