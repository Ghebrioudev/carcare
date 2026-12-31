import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { MaterialIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import { AppTheme } from '@/core/theme/theme';
import { MUI_ICON_ELEMENTS, SvgIconElement } from './mui-icon-elements';

type MaterialIconName = ComponentProps<typeof MaterialIcons>['name'];

const FALLBACK_MAP: Record<string, MaterialIconName> = {};

function materialFallbackName(name: string): MaterialIconName {
  if (FALLBACK_MAP[name]) return FALLBACK_MAP[name];
  const stripped = name
    .replace(/(_filled_rounded|_outline_rounded|_rounded|_outlined|_filled)$/, '')
    .replace(/_/g, '-');
  return stripped as MaterialIconName;
}

export interface AppIconProps {
  /** Material icon name, e.g. 'speed_rounded', 'add_a_photo_outlined', 'chevron_right'. */
  name: string;
  size?: number;
  color?: string;
}

/**
 * Renders exact Material Rounded/Outlined SVG outlines from MUI path data via react-native-svg
 * (pack Android layout notes rule 5). Falls back to MaterialIcons baseline font if an entry is absent.
 */
export const AppIcon: React.FC<AppIconProps> = ({
  name,
  size = 24,
  color = AppTheme.textPrimary,
}) => {
  const elements: SvgIconElement[] | undefined = MUI_ICON_ELEMENTS[name];
  if (!elements || elements.length === 0) {
    return (
      <MaterialIcons
        name={materialFallbackName(name)}
        size={size}
        color={color}
      />
    );
  }

  const nodes = elements.map((el, idx) => {
    if (el.d) {
      return (
        <Path
          key={idx}
          d={el.d}
          fill={color}
          fillRule={el.fillRule === 'evenodd' ? 'evenodd' : 'nonzero'}
        />
      );
    }
    if (el.tag === 'circle' && el.cx != null && el.cy != null && el.r != null) {
      return (
        <Circle
          key={idx}
          cx={Number(el.cx)}
          cy={Number(el.cy)}
          r={Number(el.r)}
          fill={color}
        />
      );
    }
    if (
      el.tag === 'rect' &&
      el.x != null &&
      el.y != null &&
      el.width != null &&
      el.height != null
    ) {
      return (
        <Rect
          key={idx}
          x={Number(el.x)}
          y={Number(el.y)}
          width={Number(el.width)}
          height={Number(el.height)}
          rx={el.rx != null ? Number(el.rx) : 0}
          fill={color}
        />
      );
    }
    return null;
  });

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {nodes}
    </Svg>
  );
};
