import { create as createAxios, AxiosInstance } from 'axios';
import { Platform } from 'react-native';

import { AppConfig } from '@/core/config/app-config';
import { ApiException } from '@/core/network/api-exception';
import { TokenStorage } from '@/core/storage/token-storage';

export type JsonMap = Record<string, unknown>;

/**
 * Applies the configured base URL, timeout, JSON headers, and saved bearer token.
 */
export class ApiClient {
  private readonly http: AxiosInstance;

  constructor(private readonly tokenStorage: TokenStorage) {
    this.http = createAxios({
      baseURL: AppConfig.apiBaseUrl,
      timeout: 15000,
      headers: {
        Accept: 'application/json',
      },
    });

    this.http.interceptors.request.use(async (config) => {
      config.baseURL = AppConfig.apiBaseUrl;
      const token = await this.tokenStorage.readToken();
      if (token !== null && token.length > 0) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
      if (config.data != null && typeof config.data.append === 'function') {
        if (Platform.OS !== 'web') {
          config.headers['Content-Type'] = 'multipart/form-data';
        } else {
          delete config.headers['Content-Type'];
        }
      }
      return config;
    });
  }

  async get(path: string): Promise<JsonMap> {
    return this._request('GET', path);
  }

  async post(path: string, data?: unknown): Promise<JsonMap> {
    return this._request('POST', path, data);
  }

  async put(path: string, data?: unknown): Promise<JsonMap> {
    return this._request('PUT', path, data);
  }

  async delete(path: string): Promise<JsonMap> {
    return this._request('DELETE', path);
  }

  private async _request(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    data?: unknown,
  ): Promise<JsonMap> {
    try {
      if (__DEV__) {
        console.info('[CarCare API request]', {
          platform: Platform.OS,
          baseUrl: AppConfig.apiBaseUrl,
          method,
          path,
        });
      }
      const response = await this.http.request({
        method,
        url: path,
        data,
      });
      if (__DEV__) {
        console.info('[CarCare API response]', {
          platform: Platform.OS,
          status: response.status,
          path,
        });
      }
      return this._responseMap(response.status, response.data);
    } catch (error) {
      if (__DEV__) {
        const nativeError = error as {
          code?: string;
          message?: string;
          response?: { status?: number; data?: unknown };
        };
        console.warn('[CarCare API error]', {
          platform: Platform.OS,
          baseUrl: AppConfig.apiBaseUrl,
          path,
          code: nativeError.code,
          message: nativeError.message,
          status: nativeError.response?.status,
          response: nativeError.response?.data,
        });
      }
      if (error instanceof ApiException) throw error;
      throw ApiException.fromDio(error);
    }
  }

  private _responseMap(status: number, data: unknown): JsonMap {
    if (data !== null && typeof data === 'object' && !Array.isArray(data)) {
      return data as JsonMap;
    }
    throw ApiException.unexpectedResponse(status);
  }
}
