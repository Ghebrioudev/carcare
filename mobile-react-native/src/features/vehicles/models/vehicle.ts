import { tryParseDate } from '@/core/utils/date-utils';

/** CarCare application module. */
export class Vehicle {
  constructor(opts: {
    id: number;
    brand: string;
    model: string;
    year: number;
    licensePlate: string;
    currentMileage: number;
    fuelType: string;
    photoUrl?: string | null;
    maintenancesCount?: number | null;
    createdAt?: Date | null;
    updatedAt?: Date | null;
  }) {
    this.id = opts.id;
    this.brand = opts.brand;
    this.model = opts.model;
    this.year = opts.year;
    this.licensePlate = opts.licensePlate;
    this.currentMileage = opts.currentMileage;
    this.fuelType = opts.fuelType;
    this.photoUrl = opts.photoUrl ?? null;
    this.maintenancesCount = opts.maintenancesCount ?? null;
    this.createdAt = opts.createdAt ?? null;
    this.updatedAt = opts.updatedAt ?? null;
  }

  readonly id: number;
  readonly brand: string;
  readonly model: string;
  readonly year: number;
  readonly licensePlate: string;
  readonly currentMileage: number;
  readonly fuelType: string;
  readonly photoUrl: string | null;
  readonly maintenancesCount: number | null;
  readonly createdAt: Date | null;
  readonly updatedAt: Date | null;

  get displayName(): string {
    return `${this.brand} ${this.model}`;
  }

  static fromJson(json: Record<string, unknown>): Vehicle {
    return new Vehicle({
      id: json['id'] as number,
      brand: json['brand'] as string,
      model: json['model'] as string,
      year: Number(json['year']),
      licensePlate: json['license_plate'] as string,
      currentMileage: Number(json['current_mileage']),
      fuelType: json['fuel_type'] as string,
      photoUrl: (json['photo_url'] as string | null | undefined) ?? null,
      maintenancesCount:
        json['maintenances_count'] != null
          ? Number(json['maintenances_count'])
          : null,
      createdAt:
        json['created_at'] != null ? tryParseDate(json['created_at']) : null,
      updatedAt:
        json['updated_at'] != null ? tryParseDate(json['updated_at']) : null,
    });
  }

  toJson(): Record<string, unknown> {
    return {
      brand: this.brand,
      model: this.model,
      year: this.year,
      license_plate: this.licensePlate,
      current_mileage: this.currentMileage,
      fuel_type: this.fuelType,
    };
  }

  copyWith(patch: {
    brand?: string;
    model?: string;
    year?: number;
    licensePlate?: string;
    currentMileage?: number;
    fuelType?: string;
    photoUrl?: string;
  }): Vehicle {
    return new Vehicle({
      id: this.id,
      brand: patch.brand ?? this.brand,
      model: patch.model ?? this.model,
      year: patch.year ?? this.year,
      licensePlate: patch.licensePlate ?? this.licensePlate,
      currentMileage: patch.currentMileage ?? this.currentMileage,
      fuelType: patch.fuelType ?? this.fuelType,
      photoUrl: patch.photoUrl ?? this.photoUrl,
      maintenancesCount: this.maintenancesCount,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    });
  }
}
