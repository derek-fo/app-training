import React from 'react';
import { Stack } from 'expo-router';
import { useThemeColors } from '@/theme/useThemeColors';

export const unstable_settings = {
  anchor: 'welcome',
};

export default function AuthLayout() {
  const { colors } = useThemeColors();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.canvas },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="welcome" />
      <Stack.Screen name="login" />
    </Stack>
  );
}
