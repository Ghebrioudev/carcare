import React from 'react';
import { View } from 'react-native';

import { AppText } from '@/core/components/app-text';
import { AppTheme } from '@/core/theme/theme';

/** Shared screen header component. */
export const ScreenHeader: React.FC<{
  title: string;
  subtitle?: string | null;
  trailing?: React.ReactNode;
}> = ({ title, subtitle, trailing }) => {
  return (
    <View
      style={{
        paddingTop: 16,
        paddingBottom: 12,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'flex-start',
      }}
    >
      <View style={{ flex: 1, alignItems: 'flex-start' }}>
        <AppText
          style={{
            fontSize: 26,
            fontWeight: '800',
            color: AppTheme.textPrimary,
            letterSpacing: -0.5,
          }}
        >
          {title}
        </AppText>
        {subtitle != null ? (
          <>
            <View style={{ height: 4 }} />
            <AppText
              style={{
                fontSize: 13.5,
                color: AppTheme.textSecondary,
                fontWeight: '400',
                lineHeight: 13.5 * 1.35,
              }}
            >
              {subtitle}
            </AppText>
          </>
        ) : null}
      </View>
      {trailing}
    </View>
  );
};
