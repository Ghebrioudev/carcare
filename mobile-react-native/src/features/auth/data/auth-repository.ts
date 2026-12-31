import { ApiClient, JsonMap } from '@/core/network/api-client';
import { ApiException } from '@/core/network/api-exception';
import { TokenStorage } from '@/core/storage/token-storage';
import { User } from '../models/user';

/** CarCare application module. */
export class AuthRepository {
  constructor(
    private readonly apiClient: ApiClient,
    private readonly tokenStorage: TokenStorage,
  ) {}

  async register(opts: {
    name: string;
    email: string;
    password: string;
    passwordConfirmation: string;
  }): Promise<User> {
    const data = await this.apiClient.post('/register', {
      name: opts.name,
      email: opts.email,
      password: opts.password,
      password_confirmation: opts.passwordConfirmation,
    });
    return this._persistAuthResponse(data);
  }

  async login(opts: { email: string; password: string }): Promise<User> {
    const data = await this.apiClient.post('/login', {
      email: opts.email,
      password: opts.password,
    });
    return this._persistAuthResponse(data);
  }

  async restoreSession(): Promise<User | null> {
    const token = await this.tokenStorage.readToken();
    if (token == null || token.length === 0) return null;

    try {
      const data = await this.apiClient.get('/profile');
      const nested = data['data'];
      const userJson =
        nested !== null && typeof nested === 'object' && !Array.isArray(nested)
          ? (nested as Record<string, unknown>)
          : data;
      return User.fromJson(userJson);
    } catch (error) {
      if (error instanceof ApiException && error.statusCode === 401) {
        await this.tokenStorage.deleteToken();
        return null;
      }
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      await this.apiClient.post('/logout');
    } finally {
      await this.tokenStorage.deleteToken();
    }
  }

  async deleteAccount(): Promise<void> {
    try {
      await this.apiClient.delete('/profile');
    } finally {
      await this.tokenStorage.deleteToken();
    }
  }

  async updateProfile(opts: {
    name?: string | null;
    email?: string | null;
    password?: string | null;
    passwordConfirmation?: string | null;
  }): Promise<User> {
    const data: JsonMap = {};
    if (opts.name != null) data['name'] = opts.name;
    if (opts.email != null) data['email'] = opts.email;
    if (opts.password != null) {
      data['password'] = opts.password;
      data['password_confirmation'] = opts.passwordConfirmation ?? null;
    }

    const response = await this.apiClient.put('/profile', data);
    const nested = response['data'];
    const userJson =
      nested !== null && typeof nested === 'object' && !Array.isArray(nested)
        ? (nested as Record<string, unknown>)
        : response;
    return User.fromJson(userJson);
  }

  private async _persistAuthResponse(data: JsonMap): Promise<User> {
    const token = data['token'];
    const userJson = data['user'];

    if (typeof token !== 'string' || token.length === 0) {
      throw new ApiException({
        message: 'Authentication token missing from server response.',
      });
    }

    if (userJson === null || typeof userJson !== 'object' || Array.isArray(userJson)) {
      throw new ApiException({
        message: 'User data missing from server response.',
      });
    }

    await this.tokenStorage.saveToken(token);
    return User.fromJson(userJson as Record<string, unknown>);
  }
}
