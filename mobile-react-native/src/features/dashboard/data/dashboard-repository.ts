import { ApiClient } from '@/core/network/api-client';
import { DashboardData } from '../models/dashboard-data';

/** CarCare application module. */
export class DashboardRepository {
  constructor(private readonly apiClient: ApiClient) {}

  async fetch(): Promise<DashboardData> {
    const data = await this.apiClient.get('/dashboard');
    const dashboardJson = data['data'];
    if (dashboardJson === null || typeof dashboardJson !== 'object' || Array.isArray(dashboardJson)) {
      throw new TypeError("Expected 'data' to be a Map<String, dynamic>");
    }
    return DashboardData.fromJson(dashboardJson as Record<string, unknown>);
  }
}
