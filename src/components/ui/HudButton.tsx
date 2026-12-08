import React, { type ReactNode } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';

type ButtonVariant = 'primary' | 'sage' | 'secondary' | 'ghost' | 'social';

interface HudButtonProps {
  label: string;
  sublabel?: string;
  rightCode?: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: ReactNode;
  rightIcon?: ReactNode;
  disabled?: boolean;
  className?: string;
}

export function HudButton({
  label,
  sublabel,
  rightCode,
  onPress,
  variant = 'primary',
  icon,
  rightIcon,
  disabled = false,
  className = '',
}: HudButtonProps) {
  const handlePress = () => {
    if (disabled) return;
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress();
  };

  const containerStyle: Record<ButtonVariant, string> = {
    primary: 'bg-signal border border-signal-bright',
    sage: 'bg-sage-fill border border-sage-fill-bright',
    secondary: 'bg-surface border border-hairline-strong',
    ghost: 'bg-transparent border border-hairline',
    social: 'bg-surface border border-hairline',
  };

  const textStyle: Record<ButtonVariant, string> = {
    primary: 'text-ink-on-fill font-display',
    sage: 'text-ink-on-fill font-display',
    secondary: 'text-ink font-display-semi',
    ghost: 'text-ink-secondary font-mono-medium',
    social: 'text-ink font-sans-medium',
  };

  const subStyle: Record<ButtonVariant, string> = {
    primary: 'text-ink-on-fill/75',
    sage: 'text-ink-on-fill/75',
    secondary: 'text-ink-muted',
    ghost: 'text-ink-muted',
    social: 'text-ink-muted',
  };

  const isSplitLayout = Boolean(sublabel || rightCode);

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole="button"
      className={`min-h-[50px] px-4 py-3.5 rounded-xs flex-row items-center ${
        isSplitLayout ? 'justify-between' : 'justify-center'
      } gap-2.5 active:opacity-80 ${containerStyle[variant]} ${
        disabled ? 'opacity-40' : ''
      } ${className}`}
    >
      <View className={`flex-row items-center gap-2.5 ${isSplitLayout ? 'flex-1' : ''}`}>
        {icon && <View>{icon}</View>}
        <View className={isSplitLayout ? 'flex-1' : ''}>
          <Text className={`text-[13px] tracking-[1.3px] uppercase ${textStyle[variant]}`}>
            {label}
          </Text>
          {sublabel && (
            <Text className={`font-mono text-[10px] mt-0.5 ${subStyle[variant]}`}>
              {sublabel}
            </Text>
          )}
        </View>
      </View>

      {rightCode && (
        <Text className={`font-mono-bold text-[11px] tracking-[1.4px] uppercase ${subStyle[variant]}`}>
          {rightCode}
        </Text>
      )}
      {rightIcon && <View>{rightIcon}</View>}
    </Pressable>
  );
}
