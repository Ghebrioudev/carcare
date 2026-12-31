import React from 'react';
import { View } from 'react-native';

import { AppText } from '@/core/components/app-text';
import { AppIcon } from '@/core/icons/app-icon';
import { AppTheme } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';

export interface StatusBadgeProps {
  label: string;
  color: string;
  icon?: string | null;
  showDot?: boolean;
  isOutlined?: boolean;
}

/** CarCare application module. */
export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  color,
  icon,
  showDot = true,
  isOutlined = false,
}) => {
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
      ) : showDot ? (
        <>
          <View
            style={{
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: color,
              shadowColor: color,
              shadowOpacity: 0.6,
              shadowRadius: 6,
            }}
          />
          <View style={{ width: 6 }} />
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

/** CarCare implementation of LicensePlateBadge. */
export const LicensePlateBadge: React.FC<{
  plate: string;
  height?: number;
}> = ({ plate, height = 28 }) => {
  return (
    <View
      style={{
        height,
        paddingHorizontal: 10,
        backgroundColor: '#18181B',
        borderRadius: 6,
        borderWidth: 1.2,
        borderColor: '#3F3F46',
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
      }}
    >
      <View
        style={{
          width: 4,
          height: height * 0.6,
          backgroundColor: AppTheme.info,
          borderRadius: 1,
        }}
      />
      <View style={{ width: 6 }} />
      <AppText
        style={{
          color: '#FFFFFF',
          fontWeight: '800',
          fontSize: 12,
          letterSpacing: 1.2,
          fontFamily: 'monospace',
        }}
      >
        {plate.toUpperCase()}
      </AppText>
    </View>
  );
};

/** CarCare implementation of MetricTile. */
export const MetricTile: React.FC<{
  label: string;
  value: string;
  icon?: string | null;
  accentColor?: string;
}> = ({ label, value, icon, accentColor }) => {
  return (
    <View
      style={{
        paddingHorizontal: 14,
        paddingVertical: 12,
        backgroundColor: withAlpha(AppTheme.surface1, 0.6),
        borderRadius: 16,
        borderWidth: 1,
        borderColor: AppTheme.border,
        alignSelf: 'flex-start',
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
        }}
      >
        {icon ? (
          <>
            <AppIcon
              name={icon}
              size={14}
              color={accentColor ?? AppTheme.textSecondary}
            />
            <View style={{ width: 6 }} />
          </>
        ) : null}
        <AppText
          style={{
            color: AppTheme.textMuted,
            fontSize: 11.5,
            fontWeight: '500',
          }}
        >
          {label}
        </AppText>
      </View>
      <View style={{ height: 4 }} />
      <AppText
        style={{
          color: AppTheme.textPrimary,
          fontSize: 15,
          fontWeight: '800',
          letterSpacing: -0.3,
        }}
      >
        {value}
      </AppText>
    </View>
  );
};
