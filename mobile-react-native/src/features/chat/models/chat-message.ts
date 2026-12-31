export type ChatRole = 'user' | 'assistant';

/** CarCare application module. */
export class ChatMessage {
  constructor(opts: {
    role: ChatRole;
    content: string;
    timestamp: Date;
  }) {
    this.role = opts.role;
    this.content = opts.content;
    this.timestamp = opts.timestamp;
  }

  readonly role: ChatRole;
  readonly content: string;
  readonly timestamp: Date;

  static user(content: string): ChatMessage {
    return new ChatMessage({ role: 'user', content, timestamp: new Date() });
  }

  static assistant(content: string): ChatMessage {
    return new ChatMessage({
      role: 'assistant',
      content,
      timestamp: new Date(),
    });
  }

  static fromHistoryJson(json: Record<string, unknown>): ChatMessage {
    const role: ChatRole = json['role'] === 'assistant' ? 'assistant' : 'user';
    return new ChatMessage({
      role,
      content: (json['content'] as string | null | undefined) ?? '',
      timestamp: new Date(),
    });
  }

  toHistoryJson(): Record<string, unknown> {
    return {
      role: this.role,
      content: this.content,
    };
  }
}
