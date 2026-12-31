import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';

import { AppText } from '@/core/components/app-text';
import { Box } from '@/core/components/box';
import { AppIcon } from '@/core/icons/app-icon';
import { AppTheme, Gradients } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';

export interface PrimaryButtonProps {
  onPressed?: (() => void) | null;
  label: string;
  icon?: string | null;
  isLoading?: boolean;
  isFullWidth?: boolean;
  height?: number;
  borderRadius?: number;
  backgroundColor?: string | null;
  foregroundColor?: string;
  fontSize?: number;
  style?: StyleProp<ViewStyle>;
}

/** CarCare application module. */
export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  onPressed,
  label,
  icon,
  isLoading = false,
  isFullWidth = true,
  height = 54,
  borderRadius = 16,
  backgroundColor,
  foregroundColor,
  fontSize = 15,
  style,
}) => {
  const isEnabled = onPressed != null && !isLoading;
  const fg = foregroundColor ?? '#FFFFFF';

  const content = (
    <Pressable
      onPress={isEnabled ? onPressed : undefined}
      disabled={!isEnabled}
      android_ripple={
        isEnabled
          ? { color: withAlpha('#FFFFFF', 0.15), foreground: true }
          : undefined
      }
      style={{ height, borderRadius, overflow: 'hidden' }}
    >
      <Box
        color={isEnabled ? (backgroundColor ?? undefined) : AppTheme.surface2}
        gradient={isEnabled && backgroundColor == null ? Gradients.primary : undefined}
        style={[
          {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius,
          },
          isEnabled
            ? {
                shadowColor: backgroundColor ?? AppTheme.primary,
                shadowOpacity: 0.35,
                shadowRadius: 18,
                shadowOffset: { width: 0, height: 6 },
              }
            : null,
        ]}
      >
        {isLoading ? (
          <ActivityIndicator size={22} color="#FFFFFF" />
        ) : (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: icon ? 8 : 0,
            }}
          >
            {icon ? <AppIcon name={icon} size={19} color={fg} /> : null}
            <AppText
              style={{
                color: isEnabled ? fg : AppTheme.textMuted,
                fontSize,
                fontWeight: '700',
                letterSpacing: -0.2,
              }}
            >
              {label}
            </AppText>
          </View>
        )}
      </Box>
    </Pressable>
  );

  if (!isFullWidth) return <View style={style}>{content}</View>;
  return <View style={[{ width: '100%' }, style]}>{content}</View>;
};

export interface GlassButtonProps {
  onPressed?: (() => void) | null;
  label: string;
  icon?: string | null;
  isLoading?: boolean;
  isFullWidth?: boolean;
  height?: number;
  borderRadius?: number;
  color?: string;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
}

/** CarCare implementation of GlassButton. */
export const GlassButton: React.FC<GlassButtonProps> = ({
  onPressed,
  label,
  icon,
  isLoading = false,
  isFullWidth = true,
  height = 50,
  borderRadius = 16,
  color,
  textColor,
  style,
}) => {
  const isEnabled = onPressed != null && !isLoading;
  const tc = textColor ?? AppTheme.textPrimary;

  const content = (
    <Pressable
      onPress={isEnabled ? onPressed : undefined}
      disabled={!isEnabled}
      android_ripple={{ color: withAlpha(AppTheme.primary, 0.1), foreground: true }}
      style={{
        height,
        backgroundColor: color ?? withAlpha(AppTheme.surface1, 0.7),
        borderRadius,
        borderWidth: 1,
        borderColor: AppTheme.border,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {isLoading ? (
          <ActivityIndicator size={20} color="#FFFFFF" />
        ) : (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: icon ? 8 : 0,
            }}
          >
            {icon ? <AppIcon name={icon} size={18} color={tc} /> : null}
            <AppText
              style={{
                color: tc,
                fontSize: 14,
                fontWeight: '600',
                letterSpacing: -0.2,
              }}
            >
              {label}
            </AppText>
          </View>
        )}
      </View>
    </Pressable>
  );

  if (!isFullWidth) return <View style={style}>{content}</View>;
  return <View style={[{ width: '100%' }, style]}>{content}</View>;
};
