import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';


import { AppText } from '@/core/components/app-text';
import { Box } from '@/core/components/box';
import { AppIcon } from '@/core/icons/app-icon';
import { AppTheme, Gradients } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';
import { useSystemInsets } from '@/core/utils/insets';
import { AppLoadingOverlay } from '@/core/widgets/app-states';
import { GlassCard } from '@/core/widgets/glass-card';
import { GlassTextField } from '@/core/widgets/glass-text-field';
import { ScreenHeader } from '@/core/widgets/main-shell';
import {
  AppDialogModal,
  DialogTextButton,
} from '@/core/widgets/material-chrome';
import { outlinedButtonStyle } from '@/core/widgets/dropdown-field';
import { GlassButton, PrimaryButton } from '@/core/widgets/primary-button';
import { useSnackBar } from '@/core/widgets/snackbar-host';
import { StatusBadge } from '@/core/widgets/status-badge';
import { useAuth } from '@/features/auth/providers/auth-provider';

/** CarCare application module. */
export const ProfileScreen: React.FC = () => {
  const auth = useAuth();
  const { showSnackBar } = useSnackBar();
  const insets = useSystemInsets();
  // Original initializes controllers once in initState from authProvider.user.
  const [name, setName] = useState(() => auth.user?.name ?? '');
  const [email, setEmail] = useState(() => auth.user?.email ?? '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [obscurePassword, setObscurePassword] = useState(true);
  const [obscureConfirm, setObscureConfirm] = useState(true);
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const submit = async () => {
    const errors: Record<string, string | null> = {
      name: name.length === 0 ? 'Required' : null,
      email:
        email.length === 0
          ? 'Required'
          : !email.includes('@')
            ? 'Invalid email'
            : null,
      password:
        showPasswordFields && password.length === 0
          ? 'Required'
          : password.length > 0 && password.length < 8
            ? 'Password must be at least 8 characters'
            : null,
      confirmPassword:
        showPasswordFields && password.length > 0
          ? confirmPassword.length === 0
            ? 'Required'
            : confirmPassword !== password
              ? 'Passwords do not match'
              : null
          : null,
    };
    setFieldErrors(errors);
    if (Object.values(errors).some(Boolean)) return;

    setIsLoading(true);
    try {
      const success = await auth.updateProfile({
        name: name.trim(),
        email: email.trim(),
        password:
          showPasswordFields && password.length > 0 ? password.trim() : null,
        passwordConfirmation:
          showPasswordFields && password.length > 0
            ? confirmPassword.trim()
            : null,
      });
      if (success) {
        showSnackBar('Profile updated successfully!');
        if (showPasswordFields) {
          setShowPasswordFields(false);
          setPassword('');
          setConfirmPassword('');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await auth.logout();
  };

  const performDeleteAccount = async () => {
    setDeleteDialogOpen(false);
    setIsLoading(true);
    try {
      const success = await auth.deleteAccount();
      if (!success) {
        showSnackBar('Failed to delete account.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: AppTheme.canvas }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ height: insets.top }} />
        <ScreenHeader
          title="Profile & Settings"
          subtitle="Manage your owner account and preferences."
        />

        {auth.user == null ? (
          <AppLoadingOverlay message="Loading profile..." />
        ) : (
          <View
            style={{
              paddingHorizontal: 20,
              paddingTop: 4,
              paddingBottom: 120 + insets.bottom,
            }}
          >
            <Box
              color="#1E1E24"
              gradient={{
                colors: ['#1E1E24', '#121215'],
                start: { x: 0, y: 0 },
                end: { x: 1, y: 1 },
              }}
              style={{
                padding: 22,
                borderRadius: 24,
                borderWidth: 1,
                borderColor: AppTheme.borderHighlighted,
                shadowColor: '#000000',
                shadowOpacity: 0.34,
                shadowRadius: 20,
                shadowOffset: { width: 0, height: 8 },
                elevation: 8,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <Box
                color={Gradients.primary.colors[0]}
                gradient={Gradients.primary}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  alignItems: 'center',
                  justifyContent: 'center',
                  shadowColor: '#3316A249',
                  shadowOpacity: 1,
                  shadowRadius: 16,
                  shadowOffset: { width: 0, height: 4 },
                }}
              >
                <AppText
                  style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '800' }}
                >
                  {auth.user.name.length > 0
                    ? auth.user.name[0].toUpperCase()
                    : 'U'}
                </AppText>
              </Box>
              <View style={{ width: 16 }} />
              <View style={{ flex: 1, alignItems: 'flex-start' }}>
                <AppText
                  style={{
                    fontSize: 18,
                    fontWeight: '800',
                    color: AppTheme.textPrimary,
                    letterSpacing: -0.3,
                  }}
                >
                  {auth.user.name}
                </AppText>
                <View style={{ height: 3 }} />
                <AppText
                  style={{ color: AppTheme.textSecondary, fontSize: 13 }}
                >
                  {auth.user.email}
                </AppText>
                <View style={{ height: 8 }} />
                <StatusBadge
                  label="GARAGE OWNER"
                  color={AppTheme.primaryLight}
                  showDot
                />
              </View>
            </Box>

            <View style={{ height: 24 }} />
            <GlassCard padding={20}>
              <AppText
                style={{
                  fontSize: 16,
                  fontWeight: '700',
                  color: AppTheme.textPrimary,
                }}
              >
                Account Credentials
              </AppText>
              <View style={{ height: 16 }} />
              <GlassTextField
                value={name}
                onChangeText={(t) => {
                  setName(t);
                  if (fieldErrors.name) setFieldErrors((e) => ({ ...e, name: null }));
                }}
                labelText="Display Name"
                prefixIcon="person_outline_rounded"
                errorText={fieldErrors.name}
              />
              <View style={{ height: 14 }} />
              <GlassTextField
                value={email}
                onChangeText={(t) => {
                  setEmail(t);
                  if (fieldErrors.email)
                    setFieldErrors((e) => ({ ...e, email: null }));
                }}
                keyboardType="email-address"
                labelText="Email Address"
                prefixIcon="email_outlined"
                errorText={fieldErrors.email}
              />
              <View style={{ height: 16 }} />

              {showPasswordFields ? (
                <>
                  <GlassTextField
                    value={password}
                    onChangeText={(t) => {
                      setPassword(t);
                      if (fieldErrors.password)
                        setFieldErrors((e) => ({ ...e, password: null }));
                    }}
                    obscureText={obscurePassword}
                    labelText="New Password"
                    hintText="At least 8 characters"
                    prefixIcon="lock_outline_rounded"
                    suffixIcon={
                      <Pressable
                        onPress={() => setObscurePassword((v) => !v)}
                        hitSlop={8}
                        style={{ padding: 8 }}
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
                    errorText={fieldErrors.password}
                  />
                  <View style={{ height: 14 }} />
                  <GlassTextField
                    value={confirmPassword}
                    onChangeText={(t) => {
                      setConfirmPassword(t);
                      if (fieldErrors.confirmPassword)
                        setFieldErrors((e) => ({ ...e, confirmPassword: null }));
                    }}
                    obscureText={obscureConfirm}
                    labelText="Confirm New Password"
                    hintText="Re-type password"
                    prefixIcon="lock_outline_rounded"
                    suffixIcon={
                      <Pressable
                        onPress={() => setObscureConfirm((v) => !v)}
                        hitSlop={8}
                        style={{ padding: 8 }}
                      >
                        <AppIcon
                          name={
                            obscureConfirm
                              ? 'visibility_outlined'
                              : 'visibility_off_outlined'
                          }
                          color={AppTheme.textSecondary}
                          size={20}
                        />
                      </Pressable>
                    }
                    errorText={fieldErrors.confirmPassword}
                  />
                  <View style={{ height: 12 }} />
                  <Pressable
                    onPress={() => {
                      setShowPasswordFields(false);
                      setPassword('');
                      setConfirmPassword('');
                    }}
                    hitSlop={8}
                    style={{ alignSelf: 'flex-start', padding: 6 }}
                  >
                    <AppText
                      style={{ color: AppTheme.primaryLight, fontSize: 14 }}
                    >
                      Cancel password change
                    </AppText>
                  </Pressable>
                </>
              ) : (
                <GlassButton
                  onPressed={() => setShowPasswordFields(true)}
                  label="Change Password"
                  icon="key_rounded"
                  height={46}
                />
              )}

              {auth.errorMessage != null ? (
                <>
                  <View style={{ height: 14 }} />
                  <AppText style={{ color: AppTheme.danger, fontSize: 13 }}>
                    {auth.errorMessage}
                  </AppText>
                </>
              ) : null}

              <View style={{ height: 20 }} />
              <PrimaryButton
                onPressed={isLoading ? null : submit}
                isLoading={isLoading}
                label="Save Changes"
                icon="check_circle_outline_rounded"
              />
            </GlassCard>

            <View style={{ height: 20 }} />
            <Pressable
              onPress={logout}
              style={[outlinedButtonStyle(withAlpha(AppTheme.danger, 0.5)), {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }]}
            >
              <AppIcon name="logout_rounded" size={18} color={AppTheme.danger} />
              <AppText
                style={{ color: AppTheme.danger, fontSize: 14, fontWeight: '600' }}
              >
                Sign Out
              </AppText>
            </Pressable>

            <View style={{ height: 28 }} />
            <View
              style={{
                padding: 20,
                backgroundColor: AppTheme.dangerGlow,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: withAlpha(AppTheme.danger, 0.3),
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <AppIcon
                  name="warning_amber_rounded"
                  color={AppTheme.danger}
                  size={20}
                />
                <View style={{ width: 8 }} />
                <AppText
                  style={{
                    color: AppTheme.danger,
                    fontWeight: '800',
                    fontSize: 15,
                  }}
                >
                  Danger Zone
                </AppText>
              </View>
              <View style={{ height: 8 }} />
              <AppText
                style={{
                  color: AppTheme.textSecondary,
                  fontSize: 12.5,
                  lineHeight: 17.5,
                }}
              >
                Erasing your account permanently removes all stored vehicles, service invoices, telemetry logs, and scheduled reminders.
              </AppText>
              <View style={{ height: 16 }} />
              <Pressable
                disabled={isLoading}
                onPress={() => {
                  setDeleteConfirmText('');
                  setDeleteError(null);
                  setDeleteDialogOpen(true);
                }}
                style={{
                  height: 46,
                  backgroundColor: AppTheme.danger,
                  borderRadius: 8,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <AppText style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600' }}>
                  Delete Account
                </AppText>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>

      <AppDialogModal
        visible={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        title="Delete Account?"
        actions={
          <>
            <DialogTextButton
              label="Cancel"
              color={AppTheme.textSecondary}
              onPress={() => setDeleteDialogOpen(false)}
            />
            <DialogTextButton
              label="Permanently Delete"
              color="#FFFFFF"
              backgroundColor={AppTheme.danger}
              bold
              onPress={() => {
                if (deleteConfirmText !== 'DELETE') {
                  setDeleteError('Must match "DELETE"');
                  return;
                }
                performDeleteAccount();
              }}
            />
          </>
        }
      >
        <AppText
          style={{
            color: AppTheme.textSecondary,
            fontSize: 14,
            lineHeight: 19.6,
          }}
        >
          {'This action is irreversible. All vehicles, log history, and reminders will be deleted.\n\nPlease type "DELETE" to confirm:'}
        </AppText>
        <View style={{ height: 16 }} />
        <TextInput
          value={deleteConfirmText}
          onChangeText={(t) => {
            setDeleteConfirmText(t);
            if (deleteError) setDeleteError(null);
          }}
          placeholder="DELETE"
          placeholderTextColor={AppTheme.textMuted}
          autoFocus
          style={{
            color: '#FFFFFF',
            fontSize: 14,
            backgroundColor: AppTheme.surface2,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: deleteError ? AppTheme.danger : AppTheme.border,
            paddingHorizontal: 12,
            paddingVertical: 10,
          }}
        />
        {deleteError != null ? (
          <AppText
            style={{ color: AppTheme.danger, fontSize: 12, marginTop: 6 }}
          >
            {deleteError}
          </AppText>
        ) : null}
      </AppDialogModal>
    </View>
  );
};
