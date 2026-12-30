import React from 'react';
import { Stack } from 'expo-router';
import { COLORS } from '@/theme/tokens';

export default function ExercisesLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.bg },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="archived" />
      <Stack.Screen name="form" />
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
