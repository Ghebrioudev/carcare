import React from 'react';
import { Pressable, StyleProp, View, ViewStyle } from 'react-native';

import { AppText } from '@/core/components/app-text';
import { Box, GradientSpec } from '@/core/components/box';
import { AppIcon } from '@/core/icons/app-icon';
import { AppTheme, Gradients, Shadows } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';

export interface AppCardProps {
  children: React.ReactNode;
  onTap?: () => void;
  padding?: number;
  color?: string;
  margin?: ViewStyle;
  borderRadius?: number;
  hasShadow?: boolean;
  borderColor?: string;
  gradient?: GradientSpec;
  style?: StyleProp<ViewStyle>;
}

/** CarCare application module. */
export const AppCard: React.FC<AppCardProps> = ({
  children,
  onTap,
  padding = 20,
  color,
  margin,
  borderRadius = 22,
  hasShadow = true,
  borderColor,
  gradient,
  style,
}) => {
  const card = (
    <Box
      color={color ?? (gradient == null ? AppTheme.surface1 : undefined)}
      gradient={color == null ? (gradient ?? Gradients.darkCard) : undefined}
      style={[
        {
          borderRadius,
          borderWidth: 1,
          borderColor: borderColor ?? AppTheme.border,
          overflow: 'hidden',
          ...(hasShadow ? Shadows.subtle : null),
        },
        style,
      ]}
    >
      <View style={{ padding }}>{children}</View>
    </Box>
  );

  if (onTap == null) {
    return margin ? <View style={margin}>{card}</View> : card;
  }

  return (
    <View style={margin}>
      <Pressable
        onPress={onTap}
        android_ripple={{ color: withAlpha(AppTheme.primary, 0.12) }}
        style={{ borderRadius, overflow: 'hidden' }}
      >
        {card}
      </Pressable>
    </View>
  );
};

/** CarCare implementation of StatCard. */
export const StatCard: React.FC<{
  icon: string;
  label: string;
  value: string;
  iconColor?: string;
  iconBackgroundColor?: string;
  onTap?: () => void;
}> = ({
  icon,
  label,
  value,
  iconColor = AppTheme.primary,
  iconBackgroundColor,
  onTap,
}) => {
  const tint = iconBackgroundColor ?? iconColor;
  return (
    <AppCard padding={16} onTap={onTap}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View
          style={{
            width: 44,
            height: 44,
            backgroundColor: withAlpha(tint, 0.12),
            borderRadius: 14,
            borderWidth: 1,
            borderColor: withAlpha(tint, 0.25),
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AppIcon name={icon} color={iconColor} size={20} />
        </View>
        <View style={{ width: 12 }} />
        <View style={{ flex: 1, alignItems: 'flex-start' }}>
          <AppText
            style={{
              color: AppTheme.textSecondary,
              fontSize: 12,
              fontWeight: '500',
            }}
            numberOfLines={1}
          >
            {label}
          </AppText>
          <View style={{ height: 2 }} />
          <AppText
            style={{
              color: AppTheme.textPrimary,
              fontSize: 17,
              fontWeight: '800',
              letterSpacing: -0.4,
            }}
            numberOfLines={1}
          >
            {value}
          </AppText>
        </View>
      </View>
    </AppCard>
  );
};

/** CarCare implementation of SectionHeader. */
export const SectionHeader: React.FC<{
  title: string;
  actionLabel?: string | null;
  onAction?: (() => void) | null;
}> = ({ title, actionLabel, onAction }) => {
  return (
    <View
      style={{
        paddingTop: 16,
        paddingBottom: 12,
        paddingLeft: 4,
        paddingRight: 4,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <AppText
        style={{
          fontSize: 18,
          fontWeight: '800',
          color: AppTheme.textPrimary,
          letterSpacing: -0.3,
        }}
      >
        {title}
      </AppText>
      {actionLabel != null && onAction != null ? (
        <Pressable
          onPress={onAction}
          android_ripple={{
            color: withAlpha(AppTheme.primary, 0.12),
            borderless: false,
          }}
          style={{
            borderRadius: 8,
            paddingHorizontal: 6,
            paddingVertical: 4,
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          <AppText
            style={{
              fontSize: 13,
              fontWeight: '700',
              color: AppTheme.primaryLight,
              letterSpacing: -0.1,
            }}
          >
            {actionLabel}
          </AppText>
          <View style={{ width: 2 }} />
          <AppIcon
            name="chevron_right"
            size={16}
            color={AppTheme.primaryLight}
          />
        </Pressable>
      ) : null}
    </View>
  );
};

/** CarCare implementation of IconBadge. */
export const IconBadge: React.FC<{
  icon: string;
  color?: string;
  size?: number;
  backgroundColor?: string;
}> = ({ icon, color = AppTheme.primary, size = 50, backgroundColor }) => {
  const bg = backgroundColor ?? color;
  return (
    <View
      style={{
        width: size,
        height: size,
        backgroundColor: withAlpha(bg, 0.12),
        borderRadius: size * 0.35,
        borderWidth: 1,
        borderColor: withAlpha(bg, 0.22),
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <AppIcon name={icon} color={color} size={size * 0.46} />
    </View>
  );
};

/** CarCare implementation of StatusChip. */
export const StatusChip: React.FC<{
  label: string;
  color: string;
  icon?: string | null;
  isOutlined?: boolean;
}> = ({ label, color, icon, isOutlined = false }) => {
  return (
    <View
      style={{
        paddingHorizontal: 10,
        paddingVertical: 5,
        backgroundColor: isOutlined ? 'transparent' : withAlpha(color, 0.12),
        borderRadius: 999,
        borderWidth: 1,
        borderColor: isOutlined ? color : withAlpha(color, 0.25),
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
      }}
    >
      {icon ? (
        <>
          <AppIcon name={icon} color={color} size={13} />
          <View style={{ width: 5 }} />
        </>
      ) : null}
      <AppText
        style={{
          color,
          fontWeight: '700',
          fontSize: 11.5,
          letterSpacing: -0.1,
        }}
      >
        {label}
      </AppText>
    </View>
  );
};

/** CarCare implementation of ReminderCard (date/mileage parameters are unused in the original too). */
export const ReminderCard: React.FC<{
  title: string;
  vehicleName: string;
  reminderType: string;
  date?: Date | null;
  mileage?: number | null;
  isOverdue?: boolean;
  onTap?: () => void;
}> = ({ title, vehicleName, reminderType, isOverdue = false, onTap }) => {
  const color = isOverdue ? AppTheme.danger : AppTheme.warning;
  return (
    <AppCard padding={16} onTap={onTap}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View
          style={{
            width: 4,
            height: 44,
            backgroundColor: color,
            borderRadius: 2,
          }}
        />
        <View style={{ width: 14 }} />
        <View style={{ flex: 1, alignItems: 'flex-start' }}>
          <AppText
            style={{
              color: AppTheme.textPrimary,
              fontSize: 15,
              fontWeight: '700',
              letterSpacing: -0.2,
            }}
          >
            {title}
          </AppText>
          <View style={{ height: 4 }} />
          <AppText
            style={{
              color: AppTheme.textSecondary,
              fontSize: 13,
            }}
          >
            {`${vehicleName} · ${reminderType}`}
          </AppText>
        </View>
        <AppIcon
          name="chevron_right"
          color={AppTheme.textMuted}
          size={20}
        />
      </View>
    </AppCard>
  );
};
