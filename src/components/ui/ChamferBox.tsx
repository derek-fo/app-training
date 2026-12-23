import React, { useState, type ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path, Polygon } from 'react-native-svg';
import { COLORS } from '@/theme/tokens';

interface ChamferBoxProps {
  children: ReactNode;
  chamfer?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
  className?: string;
}

/**
 * Container with crisp 45-degree chamfered corners (no rounded corners).
 */
export function ChamferBox({
  children,
  chamfer = 10,
  fill = COLORS.surface,
  stroke = COLORS.border,
  strokeWidth = 1,
  style,
  className = '',
}: ChamferBoxProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width !== size.width || height !== size.height) {
      setSize({ width, height });
    }
  };

  const w = size.width;
  const h = size.height;
  const inset = strokeWidth / 2;
  const c = Math.min(chamfer, w / 3, h / 3);

  const points =
    w > 0 && h > 0
      ? [
          `${inset + c},${inset}`,
          `${w - inset},${inset}`,
          `${w - inset},${h - inset - c}`,
          `${w - inset - c},${h - inset}`,
          `${inset},${h - inset}`,
          `${inset},${inset + c}`,
        ].join(' ')
      : '';

  return (
    <View onLayout={handleLayout} style={style} className={`relative ${className}`}>
      {w > 0 && h > 0 && (
        <Svg
          width={w}
          height={h}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        >
          <Polygon
            points={points}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        </Svg>
      )}
      {children}
    </View>
  );
}

interface DiagonalStripesProps {
  color?: string;
  width?: number;
  height?: number;
  count?: number;
}

export function DiagonalStripes({
  color = COLORS.border,
  width = 44,
  height = 8,
  count = 7,
}: DiagonalStripesProps) {
  const step = width / count;
  const paths: string[] = [];

  for (let i = 0; i < count; i++) {
    const x = i * step;
    paths.push(`M ${x} ${height} L ${x + step * 0.48} 0`);
  }

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <Path d={paths.join(' ')} stroke={color} strokeWidth="1.6" strokeLinecap="square" />
    </Svg>
  );
}

interface ChevronsProps {
  color?: string;
  size?: number;
  count?: number;
}

export function Chevrons({
  color = COLORS.amber,
  size = 10,
  count = 3,
}: ChevronsProps) {
  const width = count * (size * 0.75) + 4;
  const paths: string[] = [];

  for (let i = 0; i < count; i++) {
    const x = i * (size * 0.75) + 1;
    paths.push(`M ${x} 1 L ${x + size * 0.45} ${size / 2} L ${x} ${size - 1}`);
  }

  return (
    <Svg width={width} height={size} viewBox={`0 0 ${width} ${size}`} fill="none">
      <Path
        d={paths.join(' ')}
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </Svg>
  );
}
