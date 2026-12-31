import { Platform } from 'react-native';

const WEB_API_BASE_URL = 'http://127.0.0.1:8000/api';
const NATIVE_API_BASE_URL = 'http://192.168.1.73:8000/api';

const resolvedApiBaseUrl =
  Platform.OS === 'web'
    ? (process.env.EXPO_PUBLIC_API_BASE_URL?.trim() || WEB_API_BASE_URL)
    : NATIVE_API_BASE_URL;

if (__DEV__) {
  console.info('[CarCare API]', {
    platform: Platform.OS,
    baseUrl: resolvedApiBaseUrl,
    envOverride: process.env.EXPO_PUBLIC_API_BASE_URL ?? null,
  });
}

export const AppConfig = {
  // Original: String.fromEnvironment('API_BASE_URL', defaultValue: ...).
  // Port override uses Expo's compile-time EXPO_PUBLIC_API_BASE_URL.
  // Web and native apps cannot use the same loopback hostname: web can reach
  // Laravel on this machine at 127.0.0.1, while a physical device needs the
  // LAN address (or an explicit EXPO_PUBLIC_API_BASE_URL).
  get apiBaseUrl(): string {
    if (Platform.OS === 'web') {
      return process.env.EXPO_PUBLIC_API_BASE_URL?.trim() || WEB_API_BASE_URL;
    }

    // Expo Go/native must not use 127.0.0.1 or localhost: those point to the
    // iPhone itself. Ignore a stale loopback override and use the PC LAN URL.
    const override = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
    if (
      override &&
      /^https:\/\//i.test(override)
    ) {
      return override;
    }
    if (
      override &&
      /^http:\/\/192\.168\./i.test(override)
    ) {
      return override;
    }

    return NATIVE_API_BASE_URL;
  },
  appName: 'CarCare',
} as const;
