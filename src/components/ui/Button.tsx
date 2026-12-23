import React, { type ReactNode } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { ChamferBox } from '@/components/ui/ChamferBox';
import { COLORS } from '@/theme/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'danger';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: ReactNode;
  rightIcon?: ReactNode;
  disabled?: boolean;
  className?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  rightIcon,
  disabled = false,
  className = '',
}: ButtonProps) {
  const handlePress = () => {
    if (disabled) return;
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress();
  };

  const palette: Record<
    ButtonVariant,
    { fill: string; stroke: string; textClass: string }
  > = {
    primary: {
      fill: COLORS.amber,
      stroke: COLORS.amberLight,
      textClass: 'text-text-on-amber',
    },
    secondary: {
      fill: COLORS.graphite,
      stroke: COLORS.border,
      textClass: 'text-text',
    },
    danger: {
      fill: COLORS.surfaceElevated,
      stroke: COLORS.error,
      textClass: 'text-error',
    },
  };

  const current = palette[variant];

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole="button"
      className={`active:opacity-80 ${disabled ? 'opacity-40' : ''} ${className}`}
    >
      <ChamferBox
        chamfer={8}
        fill={current.fill}
        stroke={current.stroke}
        strokeWidth={1.2}
      >
        <View className="min-h-[48px] px-4 py-3 flex-row items-center justify-center gap-2.5">
          {icon && <View>{icon}</View>}
          <Text
            className={`font-display text-[13px] tracking-[1.4px] uppercase ${current.textClass}`}
          >
            {label}
          </Text>
          {rightIcon && <View>{rightIcon}</View>}
        </View>
      </ChamferBox>
    </Pressable>
  );
}
