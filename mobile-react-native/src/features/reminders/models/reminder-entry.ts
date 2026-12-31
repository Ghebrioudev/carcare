import {
  diffInDays,
  localMidnight,
  tryParseDate,
} from '@/core/utils/date-utils';

/** CarCare application module. */
export class ReminderEntry {
  constructor(opts: {
    itemId: number;
    maintenanceId: number;
    vehicleId: number;
    vehicleName: string;
    licensePlate: string;
    currentMileage: number;
    maintenanceTypeName: string;
    nextDueDate?: Date | null;
    nextDueMileage?: number | null;
  }) {
    this.itemId = opts.itemId;
    this.maintenanceId = opts.maintenanceId;
    this.vehicleId = opts.vehicleId;
    this.vehicleName = opts.vehicleName;
    this.licensePlate = opts.licensePlate;
    this.currentMileage = opts.currentMileage;
    this.maintenanceTypeName = opts.maintenanceTypeName;
    this.nextDueDate = opts.nextDueDate ?? null;
    this.nextDueMileage = opts.nextDueMileage ?? null;
  }

  readonly itemId: number;
  readonly maintenanceId: number;
  readonly vehicleId: number;
  readonly vehicleName: string;
  readonly licensePlate: string;
  readonly currentMileage: number;
  readonly maintenanceTypeName: string;
  readonly nextDueDate: Date | null;
  readonly nextDueMileage: number | null;

  static fromJson(json: Record<string, unknown>): ReminderEntry {
    return new ReminderEntry({
      itemId: json['item_id'] as number,
      maintenanceId: json['maintenance_id'] as number,
      vehicleId: json['vehicle_id'] as number,
      vehicleName: json['vehicle_name'] as string,
      licensePlate: json['license_plate'] as string,
      currentMileage: json['current_mileage'] as number,
      maintenanceTypeName: json['maintenance_type_name'] as string,
      nextDueDate:
        json['next_due_date'] != null
          ? tryParseDate(json['next_due_date'])
          : null,
      nextDueMileage:
        json['next_due_mileage'] != null
          ? Number(json['next_due_mileage'])
          : null,
    });
  }

  get hasDateReminder(): boolean {
    return this.nextDueDate != null;
  }

  get hasMileageReminder(): boolean {
    return this.nextDueMileage != null;
  }

  get isOverdueByDate(): boolean {
    if (this.nextDueDate == null) return false;
    const now = new Date();
    const nowMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    ).getTime();
    return localMidnight(this.nextDueDate) < nowMidnight;
  }

  get isDueSoonByDate(): boolean {
    if (this.nextDueDate == null || this.isOverdueByDate) return false;
    const days = diffInDays(this.nextDueDate, new Date());
    return days <= 30;
  }

  get isOverdueByMileage(): boolean {
    return this.nextDueMileage != null && this.currentMileage >= this.nextDueMileage;
  }

  get isDueSoonByMileage(): boolean {
    if (this.nextDueMileage == null || this.isOverdueByMileage) return false;
    return this.nextDueMileage - this.currentMileage <= 1000;
  }

  get mileageRemaining(): number | null {
    return this.nextDueMileage != null
      ? this.nextDueMileage - this.currentMileage
      : null;
  }

  get urgencyScore(): number {
    let score = 1000;
    if (this.isOverdueByDate) score -= 500;
    if (this.isOverdueByMileage) score -= 500;
    if (this.nextDueDate != null) {
      score += diffInDays(this.nextDueDate, new Date());
    }
    const remaining = this.mileageRemaining;
    if (remaining != null) {
      score += Math.min(500, Math.max(-500, remaining));
    }
    return score;
  }
}
