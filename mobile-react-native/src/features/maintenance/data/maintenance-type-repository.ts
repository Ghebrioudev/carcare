import { ApiClient } from '@/core/network/api-client';
import { MaintenanceType } from '../models/maintenance-type';

/** CarCare application module. */
export class MaintenanceTypeRepository {
  constructor(private readonly apiClient: ApiClient) {}

  async fetchAll(): Promise<MaintenanceType[]> {
    const data = await this.apiClient.get('/maintenance-types');
    const items = data['data'];
    if (!Array.isArray(items)) {
      throw new TypeError("Expected 'data' to be a List<dynamic>");
    }
    return items.map((item) =>
      MaintenanceType.fromJson(item as Record<string, unknown>),
    );
  }
}
