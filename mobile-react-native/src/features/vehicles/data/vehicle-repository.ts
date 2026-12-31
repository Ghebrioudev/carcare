import { ApiClient, JsonMap } from '@/core/network/api-client';
import {
  appendPayloadToFormData,
  PhotoFile,
} from '@/core/network/photo-file';
import { Vehicle } from '../models/vehicle';

function requireList(data: JsonMap, key: string): unknown[] {
  const raw = data[key];
  if (!Array.isArray(raw)) {
    throw new TypeError(`Expected '${key}' to be a List<dynamic>`);
  }
  return raw;
}

function requireMap(value: unknown, key: string): Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError(`Expected '${key}' to be a Map<String, dynamic>`);
  }
  return value as Record<string, unknown>;
}

/** CarCare application module. */
export class VehicleRepository {
  constructor(private readonly apiClient: ApiClient) {}

  async fetchAll(opts?: { search?: string | null; sort?: string | null }): Promise<Vehicle[]> {
    const search = opts?.search ?? null;
    const sort = opts?.sort ?? null;
    const querySegments: string[] = [];
    if (search != null && search.length > 0) {
      querySegments.push(`search=${encodeURIComponent(search)}`);
    }
    if (sort != null && sort.length > 0) {
      // Original bug preserved (K6): sort is not URI-encoded, unlike search.
      querySegments.push(`sort=${sort}`);
    }
    const queryString = querySegments.length > 0 ? `?${querySegments.join('&')}` : '';

    const data = await this.apiClient.get(`/vehicles${queryString}`);
    const items = requireList(data, 'data');
    return items.map((item) => Vehicle.fromJson(item as Record<string, unknown>));
  }

  async fetchById(id: number): Promise<Vehicle> {
    const data = await this.apiClient.get(`/vehicles/${id}`);
    const nested = data['data'];
    const vehicleJson =
      nested !== null && typeof nested === 'object' && !Array.isArray(nested)
        ? (nested as Record<string, unknown>)
        : data;
    return Vehicle.fromJson(vehicleJson);
  }

  async create(payload: JsonMap, photo?: PhotoFile | null): Promise<Vehicle> {
    let formData: FormData | null = null;
    if (photo != null) {
      const fd = new FormData();
      appendPayloadToFormData(fd, payload);
      fd.append('photo', { uri: photo.uri, name: photo.name, type: photo.type } as unknown as Blob);
      formData = fd;
    }
    const data = await this.apiClient.post('/vehicles', formData ?? payload);
    const vehicleJson = requireMap(data['data'], 'data');
    return Vehicle.fromJson(vehicleJson);
  }

  async update(
    id: number,
    payload: JsonMap,
    photo?: PhotoFile | null,
    removePhoto?: boolean | null,
  ): Promise<Vehicle> {
    let formData: FormData | null = null;
    if (photo != null || removePhoto != null) {
      const fd = new FormData();
      appendPayloadToFormData(fd, payload);
      if (photo != null) {
        fd.append('photo', { uri: photo.uri, name: photo.name, type: photo.type } as unknown as Blob);
      }
      if (removePhoto != null) {
        fd.append('remove_photo', removePhoto ? 'true' : 'false');
      }
      formData = fd;
    }
    const data = await this.apiClient.put(`/vehicles/${id}`, formData ?? payload);
    const nested = data['data'];
    const vehicleJson =
      nested !== null && typeof nested === 'object' && !Array.isArray(nested)
        ? (nested as Record<string, unknown>)
        : data;
    return Vehicle.fromJson(vehicleJson);
  }

  async delete(id: number): Promise<void> {
    await this.apiClient.delete(`/vehicles/${id}`);
  }
}
