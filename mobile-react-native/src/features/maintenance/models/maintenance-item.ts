import { toLocalIsoDate, tryParseDate } from '@/core/utils/date-utils';
import { MaintenanceType } from './maintenance-type';

function parseDouble(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === 'number') return value;
  const n = Number(String(value));
  return Number.isNaN(n) ? null : n;
}

/** CarCare application module. */
export class MaintenanceItem {
  constructor(opts: {
    id: number;
    maintenanceTypeId: number;
    maintenanceType?: MaintenanceType | null;
    nextDueDate?: Date | null;
    nextDueMileage?: number | null;
    notes?: string | null;
    cost?: number | null;
  }) {
    this.id = opts.id;
    this.maintenanceTypeId = opts.maintenanceTypeId;
    this.maintenanceType = opts.maintenanceType ?? null;
    this.nextDueDate = opts.nextDueDate ?? null;
    this.nextDueMileage = opts.nextDueMileage ?? null;
    this.notes = opts.notes ?? null;
    this.cost = opts.cost ?? null;
  }

  readonly id: number;
  readonly maintenanceTypeId: number;
  readonly maintenanceType: MaintenanceType | null;
  readonly nextDueDate: Date | null;
  readonly nextDueMileage: number | null;
  readonly notes: string | null;
  readonly cost: number | null;

  static fromJson(json: Record<string, unknown>): MaintenanceItem {
    const mt = json['maintenance_type'];
    return new MaintenanceItem({
      id: json['id'] as number,
      maintenanceTypeId: json['maintenance_type_id'] as number,
      maintenanceType:
        mt !== null && typeof mt === 'object' && !Array.isArray(mt)
          ? MaintenanceType.fromJson(mt as Record<string, unknown>)
          : null,
      nextDueDate:
        json['next_due_date'] != null
          ? tryParseDate(json['next_due_date'])
          : null,
      nextDueMileage:
        json['next_due_mileage'] != null
          ? Number(json['next_due_mileage'])
          : null,
      notes: (json['notes'] as string | null | undefined) ?? null,
      cost: parseDouble(json['cost']),
    });
  }

  toPayload(): Record<string, unknown> {
    const out: Record<string, unknown> = {
      maintenance_type_id: this.maintenanceTypeId,
    };
    if (this.nextDueDate != null) {
      out['next_due_date'] = toLocalIsoDate(this.nextDueDate);
    }
    if (this.nextDueMileage != null) out['next_due_mileage'] = this.nextDueMileage;
    if (this.notes != null && this.notes.length > 0) out['notes'] = this.notes;
    if (this.cost != null) out['cost'] = this.cost;
    return out;
  }
}
