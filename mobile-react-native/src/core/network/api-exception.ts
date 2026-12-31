import { isAxiosError } from 'axios';

export type ApiErrorMap = Record<string, string[]>;

/** CarCare application module. */
export class ApiException extends Error {
  readonly statusCode?: number;
  readonly errors: ApiErrorMap;

  constructor(opts: {
    message: string;
    statusCode?: number | null;
    errors?: ApiErrorMap;
  }) {
    super(opts.message);
    this.name = 'ApiException';
    this.statusCode = opts.statusCode ?? undefined;
    this.errors = opts.errors ?? {};
  }

  static fromDio(error: unknown): ApiException {
    const err = error as {
      response?: { status?: number; data?: unknown };
      code?: string;
      message?: string;
    };
    const response = isAxiosError(error) ? error.response : err?.response;
    const statusCode = response?.status;
    const parsed = ApiException._parseBody(response?.data);

    if (parsed) {
      return new ApiException({
        message: ApiException._messageFromBody(parsed, statusCode),
        statusCode,
        errors: ApiException._errorsFromBody(parsed),
      });
    }

    const code = (isAxiosError(error) ? error.code : err?.code) ?? '';
    const isNetworkOrTimeout =
      code === 'ERR_NETWORK' ||
      code === 'ECONNABORTED' ||
      code === 'ETIMEDOUT' ||
      code === 'ECONNRESET' ||
      code === 'EAI_AGAIN';

    if (isNetworkOrTimeout) {
      const timeout = code === 'ECONNABORTED' || code === 'ETIMEDOUT';
      return new ApiException({
        message: timeout
          ? 'API request timed out. Please check the Laravel server and API URL.'
          : 'Network error. The API host could not be reached or was blocked by CORS/connection policy.',
        statusCode,
      });
    }

    if (response == null && typeof err?.message === 'string') {
      const lowerMessage = err.message.toLowerCase();
      if (lowerMessage.includes('network error') || lowerMessage.includes('cors')) {
        return new ApiException({
          message: 'CORS or network policy blocked the API request. Check Laravel CORS configuration and the API URL.',
          statusCode,
        });
      }
    }

    if (statusCode != null && statusCode >= 500) {
      return new ApiException({
        message: `Server error (${statusCode}). Check that migrations are up to date (php artisan migrate).`,
        statusCode,
      });
    }

    return new ApiException({
      message: 'Unexpected server response.',
      statusCode,
    });
  }

  static unexpectedResponse(statusCode?: number | null): ApiException {
    return new ApiException({
      message:
        statusCode != null
          ? `Unexpected server response (HTTP ${statusCode}).`
          : 'Unexpected server response.',
      statusCode,
    });
  }

  private static _parseBody(data: unknown): Record<string, unknown> | null {
    if (data !== null && typeof data === 'object' && !Array.isArray(data)) {
      return data as Record<string, unknown>;
    }
    if (typeof data === 'string' && data.trim().length > 0) {
      try {
        const decoded: unknown = JSON.parse(data);
        if (decoded !== null && typeof decoded === 'object' && !Array.isArray(decoded)) {
          return decoded as Record<string, unknown>;
        }
      } catch {
        return null;
      }
    }
    return null;
  }

  private static _messageFromBody(
    body: Record<string, unknown>,
    statusCode?: number,
  ): string {
    const rawMessage = body['message'];
    const message =
      rawMessage === null || rawMessage === undefined
        ? undefined
        : typeof rawMessage === 'string'
          ? rawMessage
          : String(rawMessage);
    if (message != null && message.length > 0) return message;

    if (statusCode === 401) return 'Invalid credentials. Please try again.';
    if (statusCode === 422) return 'Validation failed. Please check your input.';
    return 'Request failed.';
  }

  private static _errorsFromBody(body: Record<string, unknown>): ApiErrorMap {
    const rawErrors = body['errors'];
    const parsedErrors: ApiErrorMap = {};
    if (rawErrors !== null && typeof rawErrors === 'object' && !Array.isArray(rawErrors)) {
      for (const [key, value] of Object.entries(rawErrors)) {
        if (Array.isArray(value)) {
          parsedErrors[String(key)] = value.map((item) => String(item));
        }
      }
    }
    return parsedErrors;
  }

  firstFieldError(field: string): string | null {
    const fieldErrors = this.errors[field];
    if (!fieldErrors || fieldErrors.length === 0) return null;
    return fieldErrors[0];
  }

  toString(): string {
    return this.message;
  }
}
