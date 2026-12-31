import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack, router, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';

import { AppProviders } from '@/core/di/app-providers';
import { AppTheme, INTER_FONTS } from '@/core/theme/theme';
import { useRootBottomStripHeight } from '@/core/utils/insets';
import { SnackBarProvider } from '@/core/widgets/snackbar-host';
import { useAuth, AuthStatus } from '@/features/auth/providers/auth-provider';

SplashScreen.preventAutoHideAsync().catch(() => {});

/** Root Expo Router layout, auth guard, font loading, and system chrome. */
const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { status } = useAuth();
  const pathname = usePathname();
  const lastNavigationRef = useRef<string | null>(null);
  const isAuthRoute = pathname === '/login' || pathname === '/register';
  const isSplash = pathname === '/splash' || pathname === '/';

  useEffect(() => {
    let target: '/splash' | '/login' | '/home' | null = null;

    if (status === AuthStatus.unknown) {
      if (!isSplash) target = '/splash';
    } else if (status === AuthStatus.unauthenticated) {
      // Unauthenticated users may remain on Login or Register. Never redirect
      // them back to Splash or repeatedly replace the same auth route.
      if (!isAuthRoute) target = '/login';
    } else if (status === AuthStatus.authenticated) {
      if (isAuthRoute || isSplash) target = '/home';
    }

    if (target !== null && lastNavigationRef.current !== target) {
      lastNavigationRef.current = target;
      router.replace(target);
    } else if (target === null) {
      lastNavigationRef.current = null;
    }
  }, [isAuthRoute, isSplash, pathname, status]);

  return <>{children}</>;
};

const AppSurface: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const bottomStrip = useRootBottomStripHeight();
  return (
    <View style={{ flex: 1, backgroundColor: '#000000' }}>
      <View style={{ flex: 1, paddingBottom: bottomStrip }}>{children}</View>
      {bottomStrip > 0 ? (
        <View style={{ height: bottomStrip, backgroundColor: '#000000' }} />
      ) : null}
    </View>
  );
};

const RootStack = () => (
  <Stack
    screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: AppTheme.canvas },
      animation: 'slide_from_right',
    }}
  >
    <Stack.Screen name="index" />
    <Stack.Screen name="splash" />
    <Stack.Screen name="login" />
    <Stack.Screen name="register" />
    <Stack.Screen name="(tabs)" />
    <Stack.Screen name="vehicles/new" />
    <Stack.Screen name="vehicles/[id]/index" />
    <Stack.Screen name="vehicles/[id]/edit" />
    <Stack.Screen name="vehicles/[id]/maintenances/index" />
    <Stack.Screen name="vehicles/[id]/maintenances/new" />
    <Stack.Screen name="maintenances/[id]/index" />
    <Stack.Screen name="maintenances/[id]/edit" />
  </Stack>
);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(INTER_FONTS);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <AppProviders>
        <SnackBarProvider>
          <AppSurface>
            {fontsLoaded || fontError ? (
              <AuthGuard>
                <RootStack />
              </AuthGuard>
            ) : null}
          </AppSurface>
        </SnackBarProvider>
      </AppProviders>
    </SafeAreaProvider>
  );
}
