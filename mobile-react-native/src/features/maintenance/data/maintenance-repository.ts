import { ApiClient, JsonMap } from '@/core/network/api-client';
import { Maintenance } from '../models/maintenance';

function requireMap(value: unknown, key: string): Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError(`Expected '${key}' to be a Map<String, dynamic>`);
  }
  return value as Record<string, unknown>;
}

/** CarCare application module. */
export class MaintenanceRepository {
  constructor(private readonly apiClient: ApiClient) {}

  async fetchByVehicle(
    vehicleId: number,
    opts?: { search?: string | null; type?: string | null; sort?: string | null },
  ): Promise<Maintenance[]> {
    const search = opts?.search ?? null;
    const type = opts?.type ?? null;
    const sort = opts?.sort ?? null;
    const querySegments: string[] = [];
    if (search != null && search.length > 0) {
      querySegments.push(`search=${encodeURIComponent(search)}`);
    }
    if (type != null && type.length > 0) {
      // Original quirk preserved: type and sort are not URI-encoded.
      querySegments.push(`type=${type}`);
    }
    if (sort != null && sort.length > 0) {
      querySegments.push(`sort=${sort}`);
    }
    const queryString = querySegments.length > 0 ? `?${querySegments.join('&')}` : '';

    const data = await this.apiClient.get(
      `/vehicles/${vehicleId}/maintenances${queryString}`,
    );
    const raw = data['data'];
    if (!Array.isArray(raw)) {
      throw new TypeError("Expected 'data' to be a List<dynamic>");
    }
    return raw.map((item) => Maintenance.fromJson(item as Record<string, unknown>));
  }

  async fetchById(id: number): Promise<Maintenance> {
    const data = await this.apiClient.get(`/maintenances/${id}`);
    const nested = data['data'];
    const maintenanceJson =
      nested !== null && typeof nested === 'object' && !Array.isArray(nested)
        ? (nested as Record<string, unknown>)
        : data;
    return Maintenance.fromJson(maintenanceJson);
  }

  async create(vehicleId: number, payload: JsonMap): Promise<Maintenance> {
    const data = await this.apiClient.post(
      `/vehicles/${vehicleId}/maintenances`,
      payload,
    );
    const maintenanceJson = requireMap(data['data'], 'data');
    return Maintenance.fromJson(maintenanceJson);
  }

  async update(id: number, payload: JsonMap): Promise<Maintenance> {
    const data = await this.apiClient.put(`/maintenances/${id}`, payload);
    const nested = data['data'];
    const maintenanceJson =
      nested !== null && typeof nested === 'object' && !Array.isArray(nested)
        ? (nested as Record<string, unknown>)
        : data;
    return Maintenance.fromJson(maintenanceJson);
  }

  async delete(id: number): Promise<void> {
    await this.apiClient.delete(`/maintenances/${id}`);
  }
}
