import React from 'react';
import { View } from 'react-native';

import { AppText } from '@/core/components/app-text';
import { AppIcon } from '@/core/icons/app-icon';
import { AppTheme } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';

/** Inline auth error container used by LoginScreen and RegisterScreen. */
export const ErrorBanner: React.FC<{ message: string }> = ({ message }) => (
  <View
    style={{
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 14,
      backgroundColor: AppTheme.dangerGlow,
      borderWidth: 1,
      borderColor: withAlpha(AppTheme.danger, 0.3),
      flexDirection: 'row',
      alignItems: 'center',
    }}
  >
    <AppIcon name="error_outline_rounded" color={AppTheme.danger} size={18} />
    <View style={{ width: 10 }} />
    <AppText
      style={{
        color: AppTheme.danger,
        fontSize: 13,
        fontWeight: '500',
        flex: 1,
      }}
    >
      {message}
    </AppText>
  </View>
);
