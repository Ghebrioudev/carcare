import React, { createContext, useCallback, useContext, useMemo } from 'react';

import { useMutableState } from '@/core/state/use-mutable-state';
import { ChatRepository } from '../data/chat-repository';
import { ChatMessage } from '../models/chat-message';

interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  errorMessage: string | null;
}

export interface ChatContextValue extends ChatState {
  hasError: boolean;
  isEmpty: boolean;
  clear: () => void;
  sendMessage: (text: string) => Promise<void>;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export const ChatProvider: React.FC<{
  repo: ChatRepository;
  children: React.ReactNode;
}> = ({ repo, children }) => {
  const [state, update, ref] = useMutableState<ChatState>({
    messages: [],
    isLoading: false,
    errorMessage: null,
  });

  const clear = useCallback(() => {
    update({ messages: [], errorMessage: null });
  }, [update]);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (trimmed.length === 0 || ref.current.isLoading) return;

      const userMessage = ChatMessage.user(trimmed);
      const history = ref.current.messages.slice();
      update((prev) => ({
        messages: [...prev.messages, userMessage],
        isLoading: true,
        errorMessage: null,
      }));

      try {
        const reply = await repo.sendMessage({ message: trimmed, history });
        update((prev) => ({ messages: [...prev.messages, reply] }));
      } catch (e) {
        // Remove the Exception prefix from provider messages.
        // ApiException.toString() -> message; generic Exception.toString() -> 'Exception: <msg>'.
        const raw =
          e instanceof Error
            ? 'toString' in e && e.toString() === e.message
              ? e.message
              : `Exception: ${e.message}`
            : String(e);
        update({ errorMessage: raw.split('Exception: ').join('') });
      } finally {
        update({ isLoading: false });
      }
    },
    [ref, repo, update],
  );

  const value = useMemo(
    () => ({
      ...state,
      hasError: state.errorMessage != null,
      isEmpty: state.messages.length === 0 && !state.isLoading,
      clear,
      sendMessage,
    }),
    [state, clear, sendMessage],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export function useChat(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}
