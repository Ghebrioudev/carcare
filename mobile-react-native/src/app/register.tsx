import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';

import { AppText } from '@/core/components/app-text';
import { AppIcon } from '@/core/icons/app-icon';
import { AppTheme } from '@/core/theme/theme';
import { useSystemInsets } from '@/core/utils/insets';
import { ErrorBanner } from '@/core/widgets/error-banner';
import { GlassCard } from '@/core/widgets/glass-card';
import { GlassTextField } from '@/core/widgets/glass-text-field';
import { PrimaryButton } from '@/core/widgets/primary-button';
import { useAuth } from '@/features/auth/providers/auth-provider';

/** CarCare application module. */
export default function RegisterScreen() {
  const auth = useAuth();
  const insets = useSystemInsets();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [obscurePassword, setObscurePassword] = useState(true);
  const [errors, setErrors] = useState<{
    name?: string | null;
    email?: string | null;
    password?: string | null;
    confirm?: string | null;
  }>({});

  const submit = async () => {
    const nextErrors: typeof errors = {
      name: name.trim().length === 0 ? 'Name is required' : null,
      email:
        email.trim().length === 0
          ? 'Email is required'
          : !email.includes('@')
            ? 'Enter a valid email'
            : null,
      password:
        password.length < 8 ? 'Password must be at least 8 characters' : null,
      confirm:
        confirmPassword !== password ? 'Passwords do not match' : null,
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    auth.clearError();
    await auth.register({
      name: name.trim(),
      email: email.trim(),
      password,
      passwordConfirmation: confirmPassword,
    });
    // AuthGuard observes status=authenticated and performs the terminal
    // navigation to /home.
  };

  return (
    <View style={{ flex: 1, backgroundColor: AppTheme.canvas }}>
      <View
        style={{
          height: insets.top,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 4,
        }}
      >
        <Pressable
          onPress={() => router.replace('/login')}
          hitSlop={8}
          style={{ padding: 10 }}
          accessibilityLabel="Back"
        >
          <AppIcon
            name="arrow_back_ios_new_rounded"
            size={20}
            color={AppTheme.textPrimary}
          />
        </Pressable>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled">
        <View
          style={{
            paddingHorizontal: 24,
            paddingVertical: 8,
          }}
        >
          <AppText
            style={{
              fontSize: 26,
              fontWeight: '800',
              color: AppTheme.textPrimary,
              letterSpacing: -0.5,
            }}
          >
            Create Account
          </AppText>
          <View style={{ height: 6 }} />
          <AppText
            style={{
              fontSize: 13.5,
              color: AppTheme.textSecondary,
            }}
          >
            Start tracking your vehicles and maintenance history.
          </AppText>
          <View style={{ height: 28 }} />

          <GlassCard padding={22}>
            <GlassTextField
              value={name}
              onChangeText={(t) => {
                setName(t);
                if (errors.name) setErrors((e) => ({ ...e, name: null }));
              }}
              labelText="Full name"
              hintText="John Doe"
              textCapitalization="words"
              prefixIcon="person_outline_rounded"
              errorText={errors.name}
            />
            <View style={{ height: 16 }} />
            <GlassTextField
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                if (errors.email) setErrors((e) => ({ ...e, email: null }));
              }}
              keyboardType="email-address"
              labelText="Email address"
              hintText="john@example.com"
              prefixIcon="mail_outline_rounded"
              errorText={errors.email}
              autoComplete="email"
            />
            <View style={{ height: 16 }} />
            <GlassTextField
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                if (errors.password) setErrors((e) => ({ ...e, password: null }));
              }}
              obscureText={obscurePassword}
              labelText="Password"
              hintText="At least 8 characters"
              prefixIcon="lock_outline_rounded"
              errorText={errors.password}
              autoComplete="new-password"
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
            <View style={{ height: 16 }} />
            <GlassTextField
              value={confirmPassword}
              onChangeText={(t) => {
                setConfirmPassword(t);
                if (errors.confirm) setErrors((e) => ({ ...e, confirm: null }));
              }}
              obscureText={obscurePassword}
              labelText="Confirm password"
              hintText="Re-enter password"
              prefixIcon="lock_outline_rounded"
              errorText={errors.confirm}
              autoComplete="new-password"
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
            label="Create Account"
            icon="person_add_outlined"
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
              Already registered?{' '}
            </AppText>
            <Pressable
              disabled={auth.isLoading}
              onPress={() => router.replace('/login')}
              style={{ borderRadius: 6, paddingHorizontal: 4, paddingVertical: 2 }}
            >
              <AppText
                style={{
                  color: AppTheme.primaryLight,
                  fontWeight: '700',
                  fontSize: 13.5,
                }}
              >
                Sign in
              </AppText>
            </Pressable>
          </View>
          <View style={{ height: 24 }} />
        </View>
      </ScrollView>
      <View style={{ height: insets.bottom }} />
    </View>
  );
}
