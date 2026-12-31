import { tryParseDate } from '@/core/utils/date-utils';
import { Maintenance } from '../../maintenance/models/maintenance';

export class VehicleSummary {
  constructor(opts: {
    id: number;
    brand: string;
    model: string;
    licensePlate: string;
  }) {
    this.id = opts.id;
    this.brand = opts.brand;
    this.model = opts.model;
    this.licensePlate = opts.licensePlate;
  }

  readonly id: number;
  readonly brand: string;
  readonly model: string;
  readonly licensePlate: string;

  get displayName(): string {
    return `${this.brand} ${this.model}`;
  }

  static fromJson(json: Record<string, unknown>): VehicleSummary {
    return new VehicleSummary({
      id: json['id'] as number,
      brand: json['brand'] as string,
      model: json['model'] as string,
      licensePlate: json['license_plate'] as string,
    });
  }
}

export class NextReminder {
  constructor(opts: {
    maintenanceType: string;
    nextDueDate?: Date | null;
    nextDueMileage?: number | null;
    vehicle: VehicleSummary;
  }) {
    this.maintenanceType = opts.maintenanceType;
    this.nextDueDate = opts.nextDueDate ?? null;
    this.nextDueMileage = opts.nextDueMileage ?? null;
    this.vehicle = opts.vehicle;
  }

  readonly maintenanceType: string;
  readonly nextDueDate: Date | null;
  readonly nextDueMileage: number | null;
  readonly vehicle: VehicleSummary;

  static fromJson(json: Record<string, unknown>): NextReminder {
    return new NextReminder({
      maintenanceType: json['maintenance_type'] as string,
      nextDueDate:
        json['next_due_date'] != null
          ? tryParseDate(json['next_due_date'])
          : null,
      nextDueMileage:
        json['next_due_mileage'] != null
          ? Number(json['next_due_mileage'])
          : null,
      vehicle: VehicleSummary.fromJson(
        json['vehicle'] as Record<string, unknown>,
      ),
    });
  }
}

export class MonthlyCost {
  constructor(
    public readonly month: string,
    public readonly cost: number,
  ) {}

  static fromJson(json: Record<string, unknown>): MonthlyCost {
    const n = Number(`${json['cost']}`);
    return new MonthlyCost(
      (json['month'] as string | null | undefined) ?? '',
      Number.isNaN(n) ? 0.0 : n,
    );
  }
}

export class CategoryCost {
  constructor(
    public readonly category: string,
    public readonly cost: number,
  ) {}

  static fromJson(json: Record<string, unknown>): CategoryCost {
    const n = Number(`${json['cost']}`);
    return new CategoryCost(
      (json['category'] as string | null | undefined) ?? '',
      Number.isNaN(n) ? 0.0 : n,
    );
  }
}

function parseTotalCost(value: unknown): number {
  const s = `${value}`.trim();
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) return 0;
  return Number(s);
}

/** CarCare application module. */
export class DashboardData {
  constructor(opts: {
    vehiclesCount: number;
    totalCost: number;
    nextReminder?: NextReminder | null;
    recentMaintenances?: Maintenance[];
    monthlyCosts?: MonthlyCost[];
    categoryCosts?: CategoryCost[];
  }) {
    this.vehiclesCount = opts.vehiclesCount;
    this.totalCost = opts.totalCost;
    this.nextReminder = opts.nextReminder ?? null;
    this.recentMaintenances = opts.recentMaintenances ?? [];
    this.monthlyCosts = opts.monthlyCosts ?? [];
    this.categoryCosts = opts.categoryCosts ?? [];
  }

  readonly vehiclesCount: number;
  readonly totalCost: number;
  readonly nextReminder: NextReminder | null;
  readonly recentMaintenances: Maintenance[];
  readonly monthlyCosts: MonthlyCost[];
  readonly categoryCosts: CategoryCost[];

  static fromJson(json: Record<string, unknown>): DashboardData {
    const rawRecent = json['recent_maintenances'];
    const rawMonthly = json['monthly_costs'];
    const rawCategory = json['category_costs'];
    const rawNext = json['next_reminder'];
    return new DashboardData({
      vehiclesCount: json['vehicles_count'] != null ? Number(json['vehicles_count']) : 0,
      totalCost: parseTotalCost(json['total_cost']),
      nextReminder:
        rawNext !== null && typeof rawNext === 'object' && !Array.isArray(rawNext)
          ? NextReminder.fromJson(rawNext as Record<string, unknown>)
          : null,
      recentMaintenances: Array.isArray(rawRecent)
        ? rawRecent.map((item) =>
            Maintenance.fromJson(item as Record<string, unknown>),
          )
        : [],
      monthlyCosts: Array.isArray(rawMonthly)
        ? rawMonthly.map((item) =>
            MonthlyCost.fromJson(item as Record<string, unknown>),
          )
        : [],
      categoryCosts: Array.isArray(rawCategory)
        ? rawCategory.map((item) =>
            CategoryCost.fromJson(item as Record<string, unknown>),
          )
        : [],
    });
  }
}
