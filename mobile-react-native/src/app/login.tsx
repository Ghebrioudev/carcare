import React, { useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';

import { AppText } from '@/core/components/app-text';
import { Box } from '@/core/components/box';
import { AppIcon } from '@/core/icons/app-icon';
import { AppTheme } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';
import { useSystemInsets } from '@/core/utils/insets';
import { ErrorBanner } from '@/core/widgets/error-banner';
import { GlassCard } from '@/core/widgets/glass-card';
import { GlassTextField } from '@/core/widgets/glass-text-field';
import { PrimaryButton } from '@/core/widgets/primary-button';
import { useAuth } from '@/features/auth/providers/auth-provider';

/** CarCare application module. */
export default function LoginScreen() {
  const auth = useAuth();
  const insets = useSystemInsets();
  const { height } = useWindowDimensions();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [obscurePassword, setObscurePassword] = useState(true);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const submit = async () => {
    const eErr =
      email.trim().length === 0
        ? 'Email is required'
        : !email.includes('@')
          ? 'Enter a valid email'
          : null;
    const pErr = password.length === 0 ? 'Password is required' : null;
    setEmailError(eErr);
    setPasswordError(pErr);
    if (eErr || pErr) return;

    auth.clearError();
    await auth.login({
      email: email.trim(),
      password,
    });
    // AuthGuard observes status=authenticated and performs the one terminal
    // navigation to /home. No explicit navigation is needed here.
  };

  return (
    <View style={{ flex: 1, backgroundColor: AppTheme.canvas }}>
      <View style={{ height: insets.top }} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          paddingHorizontal: 24,
          paddingVertical: 20,
          minHeight: height - insets.top - insets.bottom,
        }}
      >
        <View style={{ height: 12 }} />
        <Box
          color="#222228"
          gradient={{
            colors: ['#222228', '#111114'],
            start: { x: 0, y: 0 },
            end: { x: 1, y: 1 },
          }}
          style={{
            width: 68,
            height: 68,
            alignSelf: 'center',
            borderRadius: 22,
            borderWidth: 1.2,
            borderColor: withAlpha(AppTheme.primary, 0.35),
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: withAlpha(AppTheme.primary, 0.2),
            shadowOpacity: 1,
            shadowRadius: 20,
            shadowOffset: { width: 0, height: 8 },
          }}
        >
          <AppIcon name="directions_car_rounded" color="#FFFFFF" size={34} />
        </Box>

        <View style={{ height: 24 }} />
        <AppText
          style={{
            fontSize: 26,
            fontWeight: '800',
            color: AppTheme.textPrimary,
            letterSpacing: -0.5,
            textAlign: 'center',
          }}
        >
          Welcome Back
        </AppText>
        <View style={{ height: 6 }} />
        <AppText
          style={{
            fontSize: 13.5,
            color: AppTheme.textSecondary,
            textAlign: 'center',
          }}
        >
          Sign in to access your garage &amp; telemetry.
        </AppText>
        <View style={{ height: 32 }} />

        <GlassCard padding={22}>
          <GlassTextField
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              if (emailError) setEmailError(null);
            }}
            labelText="Email address"
            hintText="user@example.com"
            keyboardType="email-address"
            prefixIcon="mail_outline_rounded"
            errorText={emailError}
            autoComplete="email"
            returnKeyType="next"
          />
          <View style={{ height: 16 }} />
          <GlassTextField
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              if (passwordError) setPasswordError(null);
            }}
            labelText="Password"
            hintText="••••••••"
            obscureText={obscurePassword}
            prefixIcon="lock_outline_rounded"
            errorText={passwordError}
            autoComplete="password"
            returnKeyType="done"
            onSubmitEditing={submit}
            suffixIcon={
              <Pressable
                onPress={() => setObscurePassword((v) => !v)}
                hitSlop={8}
                accessibilityLabel="Toggle password visibility"
              >
                <AppIcon
                  name={
                    obscurePassword
                      ? 'visibility_outlined'
                      : 'visibility_off_outlined'
                  }
                  color={AppTheme.textSecondary}
                  size={20}
                />
              </Pressable>
            }
          />
        </GlassCard>

        {auth.errorMessage != null ? (
          <>
            <View style={{ height: 16 }} />
            <ErrorBanner message={auth.errorMessage} />
          </>
        ) : null}

        <View style={{ height: 24 }} />
        <PrimaryButton
          onPressed={auth.isLoading ? null : submit}
          isLoading={auth.isLoading}
          label="Sign In"
          icon="login_rounded"
        />
        <View style={{ height: 20 }} />
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <AppText
            style={{ color: AppTheme.textSecondary, fontSize: 13.5 }}
          >
            Don&apos;t have an account?{' '}
          </AppText>
          <Pressable
            disabled={auth.isLoading}
            onPress={() => router.replace('/register')}
            style={{
              borderRadius: 6,
              paddingHorizontal: 4,
              paddingVertical: 2,
            }}
          >
            <AppText
              style={{
                color: AppTheme.primaryLight,
                fontWeight: '700',
                fontSize: 13.5,
              }}
            >
              Create one
            </AppText>
          </Pressable>
        </View>
        <View style={{ height: 16 }} />
      </ScrollView>
      <View style={{ height: insets.bottom }} />
    </View>
  );
}
