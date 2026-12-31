import React from 'react';
import { Pressable, StyleProp, View, ViewStyle } from 'react-native';

import { Box, GradientSpec } from '@/core/components/box';
import { AppTheme, Gradients, Shadows } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';

export interface GlassCardProps {
  children: React.ReactNode;
  onTap?: () => void;
  padding?: number;
  margin?: ViewStyle;
  borderRadius?: number;
  blur?: number;
  backgroundColor?: string;
  borderColor?: string;
  gradient?: GradientSpec;
  hasGlow?: boolean;
  glowColor?: string;
  style?: StyleProp<ViewStyle>;
}

/** CarCare application module. */
export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  onTap,
  padding = 18,
  margin,
  borderRadius = 22,
  backgroundColor,
  borderColor,
  gradient,
  hasGlow = false,
  glowColor,
  style,
}) => {
  const content = (
    <Box
      color={backgroundColor ?? (gradient == null ? AppTheme.surface1 : null)}
      gradient={
        backgroundColor == null ? (gradient ?? Gradients.glass) : undefined
      }
      style={[
        {
          padding,
          borderRadius,
          borderWidth: 1,
          borderColor: borderColor ?? AppTheme.border,
          overflow: 'hidden',
          ...Shadows.subtle,
        },
        hasGlow
          ? {
              shadowColor: glowColor ?? AppTheme.primary,
              shadowOpacity: 0.15,
              shadowRadius: 20,
              shadowOffset: { width: 0, height: 4 },
            }
          : null,
        style,
      ]}
    >
      {children}
    </Box>
  );

  if (!onTap) {
    return <View style={margin}>{content}</View>;
  }

  return (
    <View style={margin}>
      <Pressable
        onPress={onTap}
        android_ripple={{ color: withAlpha(AppTheme.primary, 0.12) }}
        style={({ pressed }) => ({ borderRadius, overflow: 'hidden' })}
      >
        {content}
      </Pressable>
    </View>
  );
};

export interface GlassPillProps {
  children: React.ReactNode;
  padding?: { paddingHorizontal: number; paddingVertical: number };
  color?: string;
  borderColor?: string;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

/** CarCare implementation of GlassPill. */
export const GlassPill: React.FC<GlassPillProps> = ({
  children,
  padding = { paddingHorizontal: 12, paddingVertical: 6 },
  color,
  borderColor,
  borderRadius = 999,
  style,
}) => {
  return (
    <View
      style={[
        {
          ...padding,
          backgroundColor: color ?? withAlpha(AppTheme.surface2, 0.7),
          borderRadius,
          borderWidth: 1,
          borderColor: borderColor ?? AppTheme.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};
