import React, { useEffect, useState } from 'react';
import { Image, Platform, View } from 'react-native';
import {
  Activity,
  Dumbbell,
  Flame,
  Footprints,
  Layers,
  Shield,
} from 'lucide-react-native';
import type { MuscleGroup } from '@/db/types';
import {
  getLocalExerciseImageUri,
  requestExerciseImageRepair,
  subscribeExerciseImage,
} from '@/features/exercises/imageCache';
import { COLORS } from '@/theme/tokens';

interface ExerciseImageProps {
  relativePath: string | null;
  muscleGroup: MuscleGroup;
  size?: number;
  width?: number;
  height?: number;
  fullWidth?: boolean;
}

function MuscleGroupIcon({ group, size }: { group: MuscleGroup; size: number }) {
  const iconSize = Math.max(18, Math.round(size * 0.42));
  const color = COLORS.textSecondary;

  switch (group) {
    case 'peito':
      return <Shield size={iconSize} color={color} strokeWidth={1.8} />;
    case 'costas':
      return <Layers size={iconSize} color={color} strokeWidth={1.8} />;
    case 'ombro':
      return <Activity size={iconSize} color={color} strokeWidth={1.8} />;
    case 'braco':
      return <Dumbbell size={iconSize} color={color} strokeWidth={1.8} />;
    case 'perna':
      return <Footprints size={iconSize} color={color} strokeWidth={1.8} />;
    case 'core':
      return <Flame size={iconSize} color={color} strokeWidth={1.8} />;
  }
}

export function ExerciseImage({
  relativePath,
  muscleGroup,
  size = 56,
  width,
  height,
  fullWidth = false,
}: ExerciseImageProps) {
  const [, setVersion] = useState(0);
  const [failedUri, setFailedUri] = useState<string | null>(null);

  useEffect(() => {
    return subscribeExerciseImage(relativePath, () => {
      setFailedUri(null);
      setVersion((v) => v + 1);
    });
  }, [relativePath]);

  const uri = getLocalExerciseImageUri(relativePath);
  const failed = uri !== null && failedUri === uri;
  const boxWidth = width ?? size;
  const boxHeight = height ?? size;

  if (!uri || failed) {
    return (
      <View
        style={{
          width: fullWidth ? '100%' : boxWidth,
          height: boxHeight,
          backgroundColor: COLORS.surfaceElevated,
          borderColor: COLORS.border,
          borderWidth: 1,
        }}
        className="items-center justify-center"
      >
        <MuscleGroupIcon group={muscleGroup} size={Math.min(boxWidth, boxHeight)} />
      </View>
    );
  }

  return (
    <View
      style={{
        width: fullWidth ? '100%' : boxWidth,
        height: boxHeight,
        backgroundColor: COLORS.surfaceElevated,
        borderColor: COLORS.border,
        borderWidth: 1,
        overflow: 'hidden',
      }}
    >
      <Image
        source={{ uri }}
        style={{ width: fullWidth ? '100%' : boxWidth, height: boxHeight }}
        resizeMode="cover"
        onError={() => {
          setFailedUri(uri);
          if (Platform.OS !== 'web') {
            requestExerciseImageRepair(relativePath);
          }
        }}
      />
    </View>
  );
}
