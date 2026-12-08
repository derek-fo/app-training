import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { useThemeColors } from '@/theme/useThemeColors';

interface BrandMarkProps {
  size?: number;
  showCode?: boolean;
  code?: string;
}

/**
 * Geometric 6-node cluster emblem inspired by the Orion N5 reference board.
 */
export function BrandMark({
  size = 30,
  showCode = false,
  code = 'N05',
}: BrandMarkProps) {
  const { colors } = useThemeColors();
  const nodes = [
    { cx: 16, cy: 5 },
    { cx: 25.5, cy: 10.5 },
    { cx: 25.5, cy: 21.5 },
    { cx: 16, cy: 27 },
    { cx: 6.5, cy: 21.5 },
    { cx: 6.5, cy: 10.5 },
  ];

  return (
    <View className="flex-row items-center">
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Circle
          cx="16"
          cy="16"
          r="3.4"
          stroke={colors.signal}
          strokeWidth="2"
          fill="none"
        />
        {nodes.map((node, idx) => {
          const next = nodes[(idx + 1) % nodes.length];
          return (
            <React.Fragment key={idx}>
              <Line
                x1={node.cx}
                y1={node.cy}
                x2={next.cx}
                y2={next.cy}
                stroke={colors.inkSecondary}
                strokeWidth="1.2"
                strokeOpacity={0.5}
              />
              <Circle
                cx={node.cx}
                cy={node.cy}
                r="2.6"
                stroke={idx % 2 === 0 ? colors.sage : colors.ink}
                strokeWidth="1.6"
                fill={colors.canvas}
              />
            </React.Fragment>
          );
        })}
      </Svg>

      {showCode && (
        <View className="flex-row items-center ml-2.5">
          <View className="w-[1px] h-4 bg-hairline-strong mr-2.5" />
          <Text className="font-mono-bold text-xs tracking-[2.4px] text-ink">
            {code}
          </Text>
        </View>
      )}
    </View>
  );
}

interface HazardStripesProps {
  color?: string;
  width?: number;
  height?: number;
  count?: number;
}

/**
 * Crisp diagonal technical ticks (/////////) seen on top of Orion N5 cards.
 */
export function HazardStripes({
  color = '#111211',
  width = 52,
  height = 8,
  count = 8,
}: HazardStripesProps) {
  const step = width / count;
  const paths: string[] = [];

  for (let i = 0; i < count; i++) {
    const x = i * step;
    paths.push(`M ${x} ${height} L ${x + step * 0.48} 0`);
  }

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <Path
        d={paths.join(' ')}
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="square"
      />
    </Svg>
  );
}
