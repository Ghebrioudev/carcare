import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const TOKEN_KEY = 'auth_token';

/**
 * Secure token storage uses expo-secure-store on native and localStorage on web.
 */
export class TokenStorage {
  async readToken(): Promise<string | null> {
    try {
      if (Platform.OS === 'web') {
        return globalThis.localStorage?.getItem(TOKEN_KEY) ?? null;
      }
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch {
      try {
        return globalThis.localStorage?.getItem(TOKEN_KEY) ?? null;
      } catch {
        return null;
      }
    }
  }

  async saveToken(token: string): Promise<void> {
    try {
      if (Platform.OS === 'web') {
        globalThis.localStorage?.setItem(TOKEN_KEY, token);
        return;
      }
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } catch {
      try {
        globalThis.localStorage?.setItem(TOKEN_KEY, token);
      } catch {
        // ignore
      }
    }
  }

  async deleteToken(): Promise<void> {
    try {
      if (Platform.OS === 'web') {
        globalThis.localStorage?.removeItem(TOKEN_KEY);
        return;
      }
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    } catch {
      try {
        globalThis.localStorage?.removeItem(TOKEN_KEY);
      } catch {
        // ignore
      }
    }
  }
}
