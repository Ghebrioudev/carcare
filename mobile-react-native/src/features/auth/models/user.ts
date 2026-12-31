import { tryParseDate } from '@/core/utils/date-utils';

/** CarCare application module. */
export class User {
  constructor(
    public readonly id: number,
    public readonly name: string,
    public readonly email: string,
    public readonly createdAt: Date | null = null,
    public readonly updatedAt: Date | null = null,
  ) {}

  static fromJson(json: Record<string, unknown>): User {
    return new User(
      json['id'] as number,
      json['name'] as string,
      json['email'] as string,
      json['created_at'] != null ? tryParseDate(json['created_at']) : null,
      json['updated_at'] != null ? tryParseDate(json['updated_at']) : null,
    );
  }
}
