import { ApiClient } from '@/core/network/api-client';
import { ChatMessage } from '../models/chat-message';

/** CarCare application module. */
export class ChatRepository {
  constructor(private readonly apiClient: ApiClient) {}

  async sendMessage(opts: {
    message: string;
    history: ChatMessage[];
  }): Promise<ChatMessage> {
    const response = await this.apiClient.post('/chat', {
      message: opts.message,
      history: opts.history.map((m) => m.toHistoryJson()),
    });

    const data = response['data'] as Record<string, unknown> | null | undefined;
    if (data === null || typeof data !== 'object' || Array.isArray(data)) {
      throw new TypeError("Expected 'data' to be a Map<String, dynamic>");
    }
    const reply = (data['reply'] as string | null | undefined) ?? '';
    return ChatMessage.assistant(reply);
  }
}
