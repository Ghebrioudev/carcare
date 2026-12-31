import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { AppText } from '@/core/components/app-text';
import { Box } from '@/core/components/box';
import { AppIcon } from '@/core/icons/app-icon';
import { AppTheme } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';

/** CarCare application module. */
export const ChatEmptyState: React.FC<{
  suggestions: string[];
  onSuggestion: (text: string) => void;
}> = ({ suggestions, onSuggestion }) => (
  <ScrollView
    contentContainerStyle={{
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingLeft: 24,
      paddingRight: 24,
      paddingTop: 20,
      paddingBottom: 48,
    }}
  >
    <Box
      color="#222228"
      gradient={{
        colors: ['#222228', '#101014'],
        start: { x: 0, y: 0 },
        end: { x: 1, y: 1 },
      }}
      style={{
        width: 90,
        height: 90,
        borderRadius: 45,
        borderWidth: 1.2,
        borderColor: withAlpha(AppTheme.primaryLight, 0.35),
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: withAlpha(AppTheme.primary, 0.2),
        shadowOpacity: 1,
        shadowRadius: 24,
        shadowOffset: { width: 0, height: 8 },
      }}
    >
      <AppIcon
        name="auto_awesome_rounded"
        size={42}
        color={AppTheme.primaryLight}
      />
    </Box>
    <View style={{ height: 24 }} />
    <AppText
      style={{
        fontSize: 22,
        fontWeight: '800',
        color: AppTheme.textPrimary,
        letterSpacing: -0.4,
        textAlign: 'center',
      }}
    >
      Automotive AI Diagnostic
    </AppText>
    <View style={{ height: 8 }} />
    <View style={{ paddingHorizontal: 16 }}>
      <AppText
        style={{
          color: AppTheme.textSecondary,
          fontSize: 13.5,
          lineHeight: 13.5 * 1.45,
          textAlign: 'center',
        }}
      >
        Ask questions regarding your vehicles, maintenance schedule, diagnostics, or mechanical inquiries.
      </AppText>
    </View>
    <View style={{ height: 32 }} />
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        justifyContent: 'center',
      }}
    >
      {suggestions.map((q) => (
        <Pressable
          key={q}
          onPress={() => onSuggestion(q)}
          android_ripple={{ color: withAlpha(AppTheme.primary, 0.15) }}
          style={{
            paddingHorizontal: 16,
            paddingVertical: 10,
            backgroundColor: AppTheme.surface1,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: AppTheme.border,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            shadowColor: '#000000',
            shadowOpacity: 0.15,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 3 },
          }}
        >
          <AppIcon
            name="wb_incandescent_outlined"
            size={15}
            color={AppTheme.primaryLight}
          />
          <AppText
            style={{
              color: AppTheme.textPrimary,
              fontSize: 13,
              fontWeight: '600',
              flexShrink: 1,
            }}
          >
            {q}
          </AppText>
        </Pressable>
      ))}
    </View>
  </ScrollView>
);
