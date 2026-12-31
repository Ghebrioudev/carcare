import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export interface GradientSpec {
  colors: readonly [string, string, ...string[]] | readonly string[];
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  locations?: readonly number[] | null;
}

interface BoxProps extends Omit<ViewPropsWithChildren, 'style'> {
  color?: string | null;
  gradient?: GradientSpec | null;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

type ViewPropsWithChildren = React.ComponentProps<typeof View>;

/**
 * Gradient surface helper supporting
 * simultaneous color + gradient paint order (solid color painted first, gradient over it).
 */
export const Box: React.FC<BoxProps> = ({
  color,
  gradient,
  style,
  children,
  ...rest
}) => {
  return (
    <View {...rest} style={[color != null ? { backgroundColor: color } : null, style]}>
      {gradient ? (
        <LinearGradient
          pointerEvents="none"
          colors={gradient.colors as [string, string, ...string[]]}
          start={gradient.start ?? { x: 0, y: 0 }}
          end={gradient.end ?? { x: 1, y: 1 }}
          locations={
            gradient.locations
              ? (gradient.locations as [number, number, ...number[]])
              : undefined
          }
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {children}
    </View>
  );
};
