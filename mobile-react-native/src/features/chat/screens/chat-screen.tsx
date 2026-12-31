import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  ScrollViewInstance,
  TextInput,
  View,
} from 'react-native';

import { AppText } from '@/core/components/app-text';
import { Box } from '@/core/components/box';
import { AppIcon } from '@/core/icons/app-icon';
import { AppTheme, Gradients } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';
import { useSystemInsets } from '@/core/utils/insets';
import { AppErrorView } from '@/core/widgets/app-states';
import { ChatBubble } from '@/features/chat/widgets/chat-bubble';
import { ChatEmptyState } from '@/features/chat/widgets/chat-empty-state';
import { TypingIndicator } from '@/features/chat/widgets/typing-indicator';
import { useChat } from '@/features/chat/providers/chat-provider';

const SUGGESTIONS = [
  'When is my next maintenance?',
  'What service items are overdue?',
  'How much have I spent on my vehicles?',
  'Why are my brakes squeaking?',
  'Show my service history summary.',
];

/** CarCare application module. */
export const ChatScreen: React.FC = () => {
  const provider = useChat();
  const insets = useSystemInsets();
  const [text, setText] = useState('');
  const scrollRef = useRef<ScrollViewInstance | null>(null);

  // Original scrolls to maxScrollExtent + 120 after every build and after _send.
  const scrollToBottom = () => {
    scrollRef.current?.scrollTo({ y: 1e6, animated: true });
  };

  const send = async (value: string) => {
    setText('');
    await provider.sendMessage(value);
    scrollToBottom();
  };

  const isActive = !provider.isLoading && text.trim().length > 0;

  return (
    <View style={{ flex: 1, backgroundColor: AppTheme.canvas }}>
      <View style={{ height: insets.top, backgroundColor: AppTheme.canvas }} />

      <View
        style={{
          paddingLeft: 12,
          paddingRight: 16,
          paddingTop: 10,
          paddingBottom: 12,
          backgroundColor: AppTheme.canvas,
          borderBottomWidth: 1,
          borderBottomColor: AppTheme.border,
          flexDirection: 'row',
          alignItems: 'center',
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
            width: 42,
            height: 42,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: withAlpha(AppTheme.primaryLight, 0.35),
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AppIcon
            name="auto_awesome_rounded"
            size={20}
            color={AppTheme.primaryLight}
          />
        </Box>
        <View style={{ width: 12 }} />
        <View style={{ flex: 1, alignItems: 'flex-start' }}>
          <AppText
            style={{
              fontSize: 17,
              fontWeight: '800',
              color: AppTheme.textPrimary,
              letterSpacing: -0.3,
            }}
          >
            AI Assistant
          </AppText>
          <View style={{ height: 2 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View
              style={{
                width: 7,
                height: 7,
                borderRadius: 3.5,
                backgroundColor: AppTheme.primaryLight,
              }}
            />
            <View style={{ width: 6 }} />
            <AppText
              style={{ color: AppTheme.textSecondary, fontSize: 11.5 }}
            >
              {provider.isLoading
                ? 'Analyzing telemetry...'
                : 'Online • Synced with your garage'}
            </AppText>
          </View>
        </View>
        {provider.messages.length > 0 ? (
          <Pressable
            onPress={provider.clear}
            hitSlop={8}
            style={{ padding: 8 }}
            accessibilityLabel="Clear conversation"
          >
            <AppIcon
              name="delete_outline_rounded"
              color={AppTheme.textMuted}
              size={20}
            />
          </Pressable>
        ) : null}
      </View>

      <View style={{ flex: 1 }}>
        {provider.hasError ? (
          <AppErrorView
            message={provider.errorMessage ?? ''}
            onRetry={() => {}}
          />
        ) : provider.isEmpty ? (
          <ChatEmptyState suggestions={SUGGESTIONS} onSuggestion={send} />
        ) : (
          <ScrollView
            ref={scrollRef}
            onContentSizeChange={scrollToBottom}
            contentContainerStyle={{ paddingTop: 12, paddingBottom: 20 }}
          >
            {provider.messages.map((msg, index) => (
              <ChatBubble key={`${msg.role}-${index}-${msg.timestamp.getTime()}`} message={msg} />
            ))}
            {provider.isLoading ? <TypingIndicator /> : null}
          </ScrollView>
        )}
      </View>

      <View
        style={{
          paddingLeft: 16,
          paddingRight: 16,
          paddingTop: 10,
          paddingBottom: 92,
          backgroundColor: AppTheme.canvas,
          borderTopWidth: 1,
          borderTopColor: AppTheme.border,
          flexDirection: 'row',
          alignItems: 'flex-end',
        }}
      >
        <View
          style={{
            flex: 1,
            minHeight: 48,
            maxHeight: 150,
            backgroundColor: AppTheme.surface1,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: AppTheme.border,
            paddingHorizontal: 16,
            justifyContent: 'center',
            shadowColor: 'rgba(0,0,0,0.28)',
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 4 },
          }}
        >
          <TextInput
            value={text}
            onChangeText={setText}
            editable={!provider.isLoading}
            multiline
            placeholder="Ask anything about your vehicle..."
            placeholderTextColor={AppTheme.textMuted}
            onSubmitEditing={(e) => {
              const value = e.nativeEvent.text;
              if (value.trim().length > 0 && !provider.isLoading) send(value);
            }}
            style={{
              color: AppTheme.textPrimary,
              fontSize: 14.5,
              paddingVertical: 13,
              includeFontPadding: false,
              maxHeight: 124,
            }}
          />
        </View>
        <View style={{ width: 10 }} />
        <Pressable
          onPress={isActive ? () => send(text) : undefined}
          disabled={!isActive}
          style={{
            width: 46,
            height: 46,
            borderRadius: 23,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: isActive
              ? withAlpha(AppTheme.primaryLight, 0.5)
              : AppTheme.border,
            overflow: 'hidden',
          }}
        >
          <Box
            color={isActive ? undefined : AppTheme.surface2}
            gradient={isActive ? Gradients.primary : undefined}
            style={{
              width: 46,
              height: 46,
              borderRadius: 23,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {provider.isLoading ? (
              <View style={{ padding: 12 }}>
                <ActivityIndicator size={22} color="#FFFFFF" />
              </View>
            ) : (
              <AppIcon
                name="arrow_upward_rounded"
                color={isActive ? '#FFFFFF' : AppTheme.textMuted}
                size={22}
              />
            )}
          </Box>
        </Pressable>
      </View>
    </View>
  );
};
