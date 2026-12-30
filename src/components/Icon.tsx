import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { C } from '../theme';
import { ICON_PATHS, type IconName } from './iconPaths';
import type { MachineId } from '../types';

export type { IconName };

export const MACHINE_ICONS: Record<MachineId, IconName> = {
  cuve: 'water',
  feux: 'traffic-light',
  convoyeur: 'package-variant-closed',
  robot: 'spray',
  pniveau: 'train',
  ecluse: 'ferry',
  four: 'thermometer',
  portail: 'gate',
  melangeur: 'blender',
  conditionnement: 'bottle-soda',
};

export function Icon({ name, size = 24, color = C.text }: { name: IconName; size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={ICON_PATHS[name]} fill={color} />
    </Svg>
  );
}
