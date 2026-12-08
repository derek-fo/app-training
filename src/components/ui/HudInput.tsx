import React, { useState } from 'react';
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { useThemeColors } from '@/theme/useThemeColors';

interface HudInputProps extends Omit<TextInputProps, 'secureTextEntry'> {
  label: string;
  code?: string;
  unit?: string;
  error?: string;
  isPassword?: boolean;
  containerClassName?: string;
}

export function HudInput({
  label,
  code,
  unit,
  error,
  isPassword = false,
  containerClassName = '',
  onFocus,
  onBlur,
  ...rest
}: HudInputProps) {
  const { colors } = useThemeColors();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(isPassword);

  return (
    <View className={`gap-1.5 ${containerClassName}`}>
      <View className="flex-row items-center justify-between">
        <Text className="font-mono-bold text-[10px] tracking-[1.4px] text-ink-secondary uppercase">
          {label}
        </Text>
        {code && (
          <Text className="font-mono text-[10px] text-ink-muted uppercase">
            {code}
          </Text>
        )}
      </View>

      <View
        className={`flex-row items-center bg-recessed border rounded-xs px-3.5 min-h-[48px] ${
          error
            ? 'border-danger'
            : focused
              ? 'border-signal'
              : 'border-hairline'
        }`}
      >
        <TextInput
          placeholderTextColor={colors.inkSubtle}
          secureTextEntry={hidden}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          className="flex-1 py-3 font-sans text-[15px] text-ink"
          {...rest}
        />

        {unit && (
          <View className="ml-2 px-2 py-1 bg-sage-fill border border-sage-fill-bright rounded-[2px]">
            <Text className="font-mono-bold text-[10px] tracking-widest text-ink-on-fill uppercase">
              {unit}
            </Text>
          </View>
        )}

        {isPassword && (
          <Pressable
            onPress={() => setHidden((prev) => !prev)}
            hitSlop={10}
            className="ml-2 p-1"
            accessibilityLabel={hidden ? 'Mostrar senha' : 'Ocultar senha'}
          >
            {hidden ? (
              <Eye size={18} color={colors.inkMuted} />
            ) : (
              <EyeOff size={18} color={colors.signal} />
            )}
          </Pressable>
        )}
      </View>

      {error && (
        <Text className="font-mono text-[11px] text-danger">{error}</Text>
      )}
    </View>
  );
}
