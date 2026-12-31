# CarCare Mobile (Expo)

The CarCare client is a React Native application built with Expo SDK 58 and Expo Router. It connects to the Laravel API in the repository root.

## Requirements

- Node.js 20 or newer
- npm
- Expo Go for a compatible physical device, or an iOS/Android development environment for native builds

## Install and run

```sh
npm ci
npx expo start --lan
```

Scan the QR code with Expo Go. Keep the development server running while the app is open.

## API URL

The app reads `EXPO_PUBLIC_API_BASE_URL` at bundle time when provided. Otherwise it uses `http://127.0.0.1:8000/api` on web and the LAN URL configured in `src/core/config/app-config.ts` on iOS and Android. For a physical device, Laravel must listen on the LAN interface and the configured address must be reachable from that device.

For a different API host, create `.env.local` with:

```env
EXPO_PUBLIC_API_BASE_URL=http://<development-host>:8000/api
```

Restart Expo after changing the environment file; use `npx expo start -c` if a cached bundle retains an older value.

## Checks and export

```sh
npx @expo/agent-cli typecheck
npx @expo/agent-cli lint
npx expo export --platform web
```

The web export is written to the ignored `dist/` directory.
