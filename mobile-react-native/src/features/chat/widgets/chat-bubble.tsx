import React from 'react';
import { useWindowDimensions, View } from 'react-native';

import { AppText } from '@/core/components/app-text';
import { Box } from '@/core/components/box';
import { AppTheme, Gradients, Shadows } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';
import { AppFormatters } from '@/core/utils/formatters';
import { ChatMessage } from '../models/chat-message';

/** CarCare application module. */
export const ChatBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const { width } = useWindowDimensions();
  const isUser = message.role === 'user';

  return (
    <View
      style={{
        alignItems: isUser ? 'flex-end' : 'flex-start',
      }}
    >
      <View
        style={{
          marginHorizontal: 16,
          marginVertical: 6,
          maxWidth: width * 0.8,
          alignItems: isUser ? 'flex-end' : 'flex-start',
        }}
      >
        <Box
          color={isUser ? undefined : AppTheme.surface1}
          gradient={isUser ? Gradients.primary : undefined}
          style={{
            paddingHorizontal: 18,
            paddingVertical: 14,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            borderBottomLeftRadius: isUser ? 20 : 6,
            borderBottomRightRadius: isUser ? 6 : 20,
            borderWidth: 1,
            borderColor: isUser
              ? withAlpha(AppTheme.primaryLight, 0.4)
              : AppTheme.border,
            overflow: 'hidden',
            ...(isUser
              ? {
                  shadowColor: AppTheme.primary,
                  shadowOpacity: 0.25,
                  shadowRadius: 14,
                  shadowOffset: { width: 0, height: 4 },
                }
              : Shadows.subtle),
          }}
        >
          <AppText
            selectable
            style={{
              color: '#FFFFFF',
              fontSize: 14.5,
              lineHeight: 14.5 * 1.4,
              fontWeight: '400',
            }}
          >
            {message.content}
          </AppText>
        </Box>
        <View style={{ height: 4 }} />
        <View
          style={{
            paddingHorizontal: isUser ? 4 : 8,
          }}
        >
          <AppText
            style={{
              color: AppTheme.textMuted,
              fontSize: 11,
              fontWeight: '500',
            }}
          >
            {AppFormatters.timeJm(message.timestamp)}
          </AppText>
        </View>
      </View>
    </View>
  );
};
