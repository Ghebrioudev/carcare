import { parseDate, toLocalIsoDate } from '@/core/utils/date-utils';
import { Vehicle } from '../../vehicles/models/vehicle';
import { MaintenanceItem } from './maintenance-item';

function parseDouble(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === 'number') return value;
  const s = String(value).trim();
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) return null;
  return Number(s);
}

/** CarCare application module. */
export class Maintenance {
  constructor(opts: {
    id: number;
    vehicleId: number;
    performedAt: Date;
    mileage: number;
    totalCost: number;
    garageName?: string | null;
    notes?: string | null;
    items?: MaintenanceItem[];
    vehicle?: Vehicle | null;
  }) {
    this.id = opts.id;
    this.vehicleId = opts.vehicleId;
    this.performedAt = opts.performedAt;
    this.mileage = opts.mileage;
    this.totalCost = opts.totalCost;
    this.garageName = opts.garageName ?? null;
    this.notes = opts.notes ?? null;
    this.items = opts.items ?? [];
    this.vehicle = opts.vehicle ?? null;
  }

  readonly id: number;
  readonly vehicleId: number;
  readonly performedAt: Date;
  readonly mileage: number;
  readonly totalCost: number;
  readonly garageName: string | null;
  readonly notes: string | null;
  readonly items: MaintenanceItem[];
  readonly vehicle: Vehicle | null;

  static fromJson(json: Record<string, unknown>): Maintenance {
    const rawItems = json['items'];
    const rawVehicle = json['vehicle'];
    return new Maintenance({
      id: json['id'] as number,
      vehicleId: json['vehicle_id'] as number,
      performedAt: parseDate(json['performed_at'] as string),
      mileage: json['mileage'] as number,
      totalCost: parseDouble(json['total_cost']) ?? 0,
      garageName: (json['garage_name'] as string | null | undefined) ?? null,
      notes: (json['notes'] as string | null | undefined) ?? null,
      items: Array.isArray(rawItems)
        ? rawItems.map((item) =>
            MaintenanceItem.fromJson(item as Record<string, unknown>),
          )
        : [],
      vehicle:
        rawVehicle !== null &&
        typeof rawVehicle === 'object' &&
        !Array.isArray(rawVehicle)
          ? Vehicle.fromJson(rawVehicle as Record<string, unknown>)
          : null,
    });
  }

  toPayload(items: Record<string, unknown>[]): Record<string, unknown> {
    const out: Record<string, unknown> = {
      performed_at: toLocalIsoDate(this.performedAt),
      mileage: this.mileage,
    };
    if (this.garageName != null && this.garageName.length > 0) {
      out['garage_name'] = this.garageName;
    }
    out['total_cost'] = this.totalCost;
    if (this.notes != null && this.notes.length > 0) out['notes'] = this.notes;
    out['items'] = items;
    return out;
  }
}
