# Repository guidance

- This repository contains a Laravel API at the root and the CarCare Expo application in `mobile-react-native/`.
- Keep Laravel API behavior and the Expo client aligned; do not put application routes or non-route code under `mobile-react-native/src/app/` unless they are Expo Router screens/layouts.
- Before changing Expo SDK or React Native APIs, consult the installed SDK 58 docs and package types. Install dependencies using `npx @expo/agent-cli install`.
- For the mobile app, verify with `npx @expo/agent-cli typecheck`, `npx @expo/agent-cli lint`, and `npx expo export --platform web`.
- Keep secrets in environment files and never commit them.
