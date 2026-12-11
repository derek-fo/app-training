import React, { type ReactNode } from 'react';
import {
  SafeAreaView as RNSafeAreaView,
  type Edge,
} from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';
import { useThemeColors } from '@/theme/useThemeColors';

const StyledSafeAreaView = withUniwind(RNSafeAreaView);

interface SafeScreenProps {
  children: ReactNode;
  edges?: Edge[];
  className?: string;
}

export function SafeScreen({
  children,
  edges,
  className = '',
}: SafeScreenProps) {
  const { colors } = useThemeColors();

  return (
    <StyledSafeAreaView
      edges={edges}
      style={{ flex: 1, backgroundColor: colors.canvas }}
      className={`flex-1 bg-canvas ${className}`}
    >
      {children}
    </StyledSafeAreaView>
  );
}
