import React, { useState } from 'react';
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { ChamferBox } from '@/components/ui/ChamferBox';
import { COLORS } from '@/theme/tokens';

interface TextFieldProps extends Omit<TextInputProps, 'secureTextEntry'> {
  label: string;
  unit?: string;
  error?: string;
  isPassword?: boolean;
  containerClassName?: string;
}

export function TextField({
  label,
  unit,
  error,
  isPassword = false,
  containerClassName = '',
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(isPassword);

  const strokeColor = error
    ? COLORS.error
    : focused
      ? COLORS.amber
      : COLORS.border;

  return (
    <View className={`gap-1.5 ${containerClassName}`}>
      <Text className="font-display-semi text-[11px] tracking-[1.2px] text-text-secondary uppercase">
        {label}
      </Text>

      <ChamferBox
        chamfer={6}
        fill={COLORS.surfaceElevated}
        stroke={strokeColor}
        strokeWidth={1.2}
      >
        <View className="flex-row items-center px-3.5 min-h-[48px] overflow-hidden">
          <TextInput
            placeholderTextColor={COLORS.textSecondary}
            secureTextEntry={hidden}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            style={{ minWidth: 0 }}
            className="flex-1 min-w-0 py-3 font-sans text-[15px] text-text"
            {...rest}
          />

          {unit && (
            <View className="ml-2 px-2 py-1 bg-graphite border border-border">
              <Text className="font-mono-bold text-[10px] tracking-wider text-text-secondary uppercase">
                {unit}
              </Text>
            </View>
          )}

          {isPassword && (
            <Pressable
              onPress={() => setHidden((prev) => !prev)}
              accessibilityRole="button"
              accessibilityLabel={hidden ? 'Mostrar senha' : 'Ocultar senha'}
              className="ml-1 min-w-[48px] min-h-[48px] items-center justify-center -mr-2"
            >
              {hidden ? (
                <Eye size={18} color={COLORS.textSecondary} />
              ) : (
                <EyeOff size={18} color={COLORS.amber} />
              )}
            </Pressable>
          )}
        </View>
      </ChamferBox>

      {error && (
        <Text className="font-sans text-[12px] text-error">{error}</Text>
      )}
    </View>
  );
}
