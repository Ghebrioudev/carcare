/** CarCare application module. */
export class MaintenanceType {
  constructor(
    public readonly id: number,
    public readonly name: string,
  ) {}

  static fromJson(json: Record<string, unknown>): MaintenanceType {
    return new MaintenanceType(json['id'] as number, json['name'] as string);
  }
}
