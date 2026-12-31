import React, { useState, type ReactNode } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { ChamferBox } from '@/components/ui/ChamferBox';
import { useReducedMotion } from '@/components/ui/FadeSlideIn';
import { COLORS } from '@/theme/tokens';

export type ButtonVariant = 'primary' | 'bone' | 'secondary' | 'danger';

interface ButtonProps {
  label: string;
  sublabel?: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: ReactNode;
  rightIcon?: ReactNode;
  disabled?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  label,
  sublabel,
  onPress,
  variant = 'primary',
  icon,
  rightIcon,
  disabled = false,
  className = '',
  style,
}: ButtonProps) {
  const reducedMotion = useReducedMotion();
  const [scale] = useState(() => new Animated.Value(1));

  const animateTo = (value: number) => {
    if (reducedMotion) return;
    Animated.timing(scale, {
      toValue: value,
      duration: 90,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = () => {
    if (disabled) return;
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress();
  };

  const palette: Record<
    ButtonVariant,
    { fill: string; stroke: string; textClass: string; subClass: string }
  > = {
    primary: {
      fill: COLORS.amber,
      stroke: COLORS.amberLight,
      textClass: 'text-text-on-amber',
      subClass: 'text-text-on-amber/75',
    },
    bone: {
      fill: COLORS.bone,
      stroke: COLORS.boneLight,
      textClass: 'text-text-on-bone',
      subClass: 'text-text-on-bone/75',
    },
    secondary: {
      fill: COLORS.graphite,
      stroke: COLORS.border,
      textClass: 'text-text',
      subClass: 'text-text-secondary',
    },
    danger: {
      fill: COLORS.surfaceElevated,
      stroke: COLORS.error,
      textClass: 'text-error',
      subClass: 'text-text-secondary',
    },
  };

  const current = palette[variant];
  const splitLayout = Boolean(sublabel);

  return (
    <Animated.View style={[style, { transform: [{ scale }] }]} className={className}>
      <Pressable
        onPress={handlePress}
        onPressIn={() => animateTo(0.98)}
        onPressOut={() => animateTo(1)}
        disabled={disabled}
        accessibilityRole="button"
        className={disabled ? 'opacity-40' : ''}
      >
        <ChamferBox
          chamfer={10}
          fill={current.fill}
          stroke={current.stroke}
          strokeWidth={1.2}
        >
          <View
            className={`min-h-[48px] px-4 py-3 flex-row items-center ${
              splitLayout ? 'justify-between' : 'justify-center'
            } gap-2.5`}
          >
            <View
              className={`flex-row items-center gap-2.5 min-w-0 ${
                splitLayout ? 'flex-1' : 'shrink'
              }`}
            >
              {icon && <View className="shrink-0">{icon}</View>}
              <View className={splitLayout ? 'flex-1 min-w-0' : 'shrink min-w-0'}>
                <Text
                  className={`font-display text-[13px] tracking-[1.4px] uppercase ${
                    splitLayout ? '' : 'text-center'
                  } ${current.textClass}`}
                >
                  {label}
                </Text>
                {sublabel && (
                  <Text className={`font-sans text-[11px] mt-0.5 ${current.subClass}`}>
                    {sublabel}
                  </Text>
                )}
              </View>
            </View>
            {rightIcon && <View className="shrink-0">{rightIcon}</View>}
          </View>
        </ChamferBox>
      </Pressable>
    </Animated.View>
  );
}
