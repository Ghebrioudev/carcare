import { ApiClient } from '@/core/network/api-client';
import { ReminderEntry } from '../models/reminder-entry';

/** CarCare application module. */
export class ReminderRepository {
  constructor(private readonly apiClient: ApiClient) {}

  async fetchAll(): Promise<ReminderEntry[]> {
    const data = await this.apiClient.get('/reminders');
    const items = data['data'];
    if (!Array.isArray(items)) {
      throw new TypeError("Expected 'data' to be a List<dynamic>");
    }
    return items.map((item) =>
      ReminderEntry.fromJson(item as Record<string, unknown>),
    );
  }
}
