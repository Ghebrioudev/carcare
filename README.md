# CarCare

CarCare consists of a Laravel JSON API and a React Native / Expo mobile application.

## Components

- `app/`, `routes/`, `database/`, `config/`: Laravel backend.
- `mobile-react-native/`: Expo SDK 58 mobile app for iOS, Android, and web.
- `postman/`: API requests and environment template.

## Laravel API

Install PHP and Composer dependencies, configure the root `.env`, create the database, then run migrations and seed data as needed:

```sh
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve --host=0.0.0.0 --port=8000
```

The API is under `/api`; authentication endpoints include `POST /api/login` and `POST /api/register`.

## Expo application

See [`mobile-react-native/README.md`](mobile-react-native/README.md) for installation, API URL configuration, and development/build commands.

The Expo app accepts `EXPO_PUBLIC_API_BASE_URL`. Without an override, web uses `http://127.0.0.1:8000/api` and native uses the development machine's LAN address configured in `mobile-react-native/src/core/config/app-config.ts`. Update that native address when the machine's LAN IP changes.

## Verification

```sh
cd mobile-react-native
npm ci
npx @expo/agent-cli typecheck
npx @expo/agent-cli lint
npx expo export --platform web
```

Laravel tests can be run from the repository root with `php artisan test`.
