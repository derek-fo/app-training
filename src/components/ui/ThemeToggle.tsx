import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Moon, Sun } from 'lucide-react-native';
import { useThemeColors } from '@/theme/useThemeColors';

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { isDark, colors, toggleTheme } = useThemeColors();

  const handlePress = () => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    toggleTheme();
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={isDark ? 'Alternar para tema claro' : 'Alternar para tema escuro'}
      className="flex-row items-center gap-2 border border-hairline bg-surface px-3 py-2 rounded-sm active:opacity-75"
    >
      <View
        className="w-2 h-2 rounded-full"
        style={{ backgroundColor: colors.signal }}
      />
      {isDark ? (
        <Moon size={14} color={colors.sage} strokeWidth={2.2} />
      ) : (
        <Sun size={14} color={colors.signalText} strokeWidth={2.2} />
      )}
      {!compact && (
        <Text className="font-mono-bold text-[11px] tracking-widest text-ink uppercase">
          {isDark ? 'DARK' : 'LIGHT'}
        </Text>
      )}
    </Pressable>
  );
}
