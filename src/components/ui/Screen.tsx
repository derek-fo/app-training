import React, { type ReactNode } from 'react';
import {
  SafeAreaView as RNSafeAreaView,
  type Edge,
} from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';
import { COLORS } from '@/theme/tokens';

const StyledSafeAreaView = withUniwind(RNSafeAreaView);

interface ScreenProps {
  children: ReactNode;
  edges?: Edge[];
  className?: string;
}

export function Screen({ children, edges, className = '' }: ScreenProps) {
  return (
    <StyledSafeAreaView
      edges={edges}
      style={{ flex: 1, backgroundColor: COLORS.bg }}
      className={`flex-1 bg-bg ${className}`}
    >
      {children}
    </StyledSafeAreaView>
  );
}
