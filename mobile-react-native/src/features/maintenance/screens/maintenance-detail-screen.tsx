import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';

import { AppText } from '@/core/components/app-text';
import { Box } from '@/core/components/box';
import { useRepositories } from '@/core/di/app-providers';
import { ApiException } from '@/core/network/api-exception';
import { AppIcon } from '@/core/icons/app-icon';
import { maintenanceEditHref } from '@/core/navigation/app-routes';
import { AppTheme } from '@/core/theme/theme';
import { useSystemInsets } from '@/core/utils/insets';
import { AppFormatters } from '@/core/utils/formatters';
import { AppCard } from '@/core/widgets/app-card';
import { AppErrorView, AppLoadingOverlay } from '@/core/widgets/app-states';
import { GlassCard } from '@/core/widgets/glass-card';
import {
  AppDialogModal,
  DialogTextButton,
} from '@/core/widgets/material-chrome';
import { useSnackBar } from '@/core/widgets/snackbar-host';
import { MetricTile, StatusBadge } from '@/core/widgets/status-badge';
import { Maintenance } from '@/features/maintenance/models/maintenance';
import { useMaintenances } from '@/features/maintenance/providers/maintenance-provider';

/** CarCare application module. */
export const MaintenanceDetailScreen: React.FC<{ maintenanceId: number }> = ({
  maintenanceId,
}) => {
  const { maintenanceRepository } = useRepositories();
  const provider = useMaintenances();
  const { showSnackBar } = useSnackBar();
  const insets = useSystemInsets();
  const [maintenance, setMaintenance] = useState<Maintenance | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const mountedRef = useRef(true);

  const loadMaintenance = async () => {
    await Promise.resolve();
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const result = await maintenanceRepository.fetchById(maintenanceId);
      if (mountedRef.current) {
        setMaintenance(result);
        setIsLoading(false);
      }
    } catch (error) {
      if (mountedRef.current) {
        setErrorMessage(
          error instanceof ApiException ? error.message : String(error),
        );
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    const timer = setTimeout(() => {
      loadMaintenance().catch(() => {});
    }, 0);
    return () => {
      clearTimeout(timer);
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maintenanceId]);

  const deleteMaintenance = async () => {
    setConfirmDelete(false);
    const success = await provider.delete(maintenanceId);
    if (success) {
      router.back();
    } else {
      showSnackBar(provider.errorMessage ?? 'Delete failed');
    }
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
          onPress={() => router.back()}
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
        <AppText style={{ fontSize: 19, fontWeight: '700', letterSpacing: -0.3 }}>
          Service Invoice
        </AppText>
        {maintenance != null ? (
          <Pressable
            onPress={() => router.push(maintenanceEditHref(maintenanceId))}
            hitSlop={8}
            style={{ padding: 10, marginLeft: 'auto' }}
            accessibilityLabel="Edit service record"
          >
            <AppIcon
              name="edit_outlined"
              size={20}
              color={AppTheme.textPrimary}
            />
          </Pressable>
        ) : null}
      </View>

      {isLoading ? (
        <AppLoadingOverlay message="Loading service invoice..." />
      ) : errorMessage != null ? (
        <AppErrorView message={errorMessage} onRetry={loadMaintenance} />
      ) : maintenance != null ? (
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: 60 + insets.bottom,
          }}
        >
          <Box
            color="#1C1C22"
            gradient={{
              colors: ['#1C1C22', '#101013'],
              start: { x: 0, y: 0 },
              end: { x: 1, y: 1 },
            }}
            style={{
              padding: 22,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: AppTheme.borderHighlighted,
              shadowColor: '#000000DA',
              shadowOpacity: 1,
              shadowRadius: 24,
              shadowOffset: { width: 0, height: 8 },
              elevation: 12,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <AppText
                style={{
                  color: AppTheme.textMuted,
                  fontSize: 11,
                  fontWeight: '700',
                  letterSpacing: 1.2,
                }}
              >
                TOTAL SERVICE COST
              </AppText>
              <StatusBadge
                label="COMPLETED"
                color={AppTheme.primaryLight}
                showDot
              />
            </View>
            <View style={{ height: 6 }} />
            <AppText
              style={{
                color: '#FFFFFF',
                fontSize: 28,
                fontWeight: '900',
                letterSpacing: -0.5,
              }}
            >
              {AppFormatters.currency(maintenance.totalCost)}
            </AppText>
            <View style={{ height: 16 }} />
            <View style={{ height: 1, backgroundColor: AppTheme.border }} />
            <View style={{ height: 14 }} />
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              {maintenance.vehicle != null ? (
                <View style={{ alignItems: 'flex-start', flexShrink: 1 }}>
                  <AppText
                    style={{
                      color: AppTheme.textPrimary,
                      fontWeight: '700',
                      fontSize: 15,
                    }}
                  >
                    {maintenance.vehicle.displayName}
                  </AppText>
                  <View style={{ height: 2 }} />
                  <AppText
                    style={{ color: AppTheme.textSecondary, fontSize: 12.5 }}
                  >
                    {maintenance.vehicle.licensePlate}
                  </AppText>
                </View>
              ) : null}
              <AppText
                style={{
                  color: AppTheme.textSecondary,
                  fontSize: 13,
                  fontWeight: '600',
                }}
              >
                {AppFormatters.date(maintenance.performedAt)}
              </AppText>
            </View>
          </Box>

          <View style={{ height: 18 }} />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <MetricTile
                label="Odometer at Visit"
                value={AppFormatters.mileage(maintenance.mileage)}
                icon="speed_rounded"
                accentColor={AppTheme.primaryLight}
              />
            </View>
            <View style={{ flex: 1 }}>
              <MetricTile
                label="Garage Facility"
                value={
                  maintenance.garageName != null &&
                  maintenance.garageName.length > 0
                    ? maintenance.garageName
                    : 'Independent'
                }
                icon="store_rounded"
                accentColor={AppTheme.secondary}
              />
            </View>
          </View>

          {maintenance.notes != null && maintenance.notes.length > 0 ? (
            <>
              <View style={{ height: 16 }} />
              <GlassCard padding={18}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <AppIcon
                    name="notes_rounded"
                    size={16}
                    color={AppTheme.textSecondary}
                  />
                  <View style={{ width: 8 }} />
                  <AppText
                    style={{
                      fontSize: 13,
                      fontWeight: '700',
                      color: AppTheme.textSecondary,
                    }}
                  >
                    Technician Notes
                  </AppText>
                </View>
                <View style={{ height: 8 }} />
                <AppText
                  style={{
                    color: AppTheme.textPrimary,
                    fontSize: 14,
                    lineHeight: 19.6,
                  }}
                >
                  {maintenance.notes}
                </AppText>
              </GlassCard>
            </>
          ) : null}

          <View style={{ height: 24 }} />
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <AppText
              style={{
                fontSize: 18,
                fontWeight: '800',
                color: AppTheme.textPrimary,
                letterSpacing: -0.3,
              }}
            >
              Operations Performed
            </AppText>
            <View
              style={{
                paddingHorizontal: 8,
                paddingVertical: 3,
                backgroundColor: AppTheme.surface2,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: AppTheme.border,
              }}
            >
              <AppText
                style={{
                  color: AppTheme.textSecondary,
                  fontSize: 12,
                  fontWeight: '600',
                }}
              >
                {`${maintenance.items.length} items`}
              </AppText>
            </View>
          </View>
          <View style={{ height: 12 }} />

          {maintenance.items.map((item, index) => (
            <View key={`${item.id}-${index}`} style={{ marginBottom: 12 }}>
              <AppCard padding={16}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <AppText
                    style={{
                      fontSize: 15.5,
                      fontWeight: '700',
                      color: AppTheme.textPrimary,
                      flexShrink: 1,
                    }}
                  >
                    {item.maintenanceType?.name ?? 'Operation'}
                  </AppText>
                  {item.cost != null ? (
                    <AppText
                      style={{
                        color: AppTheme.primaryLight,
                        fontWeight: '800',
                        fontSize: 15,
                      }}
                    >
                      {AppFormatters.currency(item.cost)}
                    </AppText>
                  ) : null}
                </View>
                {item.notes != null && item.notes.length > 0 ? (
                  <>
                    <View style={{ height: 6 }} />
                    <AppText
                      style={{ color: AppTheme.textSecondary, fontSize: 13 }}
                    >
                      {item.notes}
                    </AppText>
                  </>
                ) : null}
                {item.nextDueDate != null || item.nextDueMileage != null ? (
                  <>
                    <View style={{ height: 12 }} />
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                      {item.nextDueDate != null ? (
                        <StatusBadge
                          label={`Next: ${AppFormatters.date(item.nextDueDate)}`}
                          color={AppTheme.warning}
                          icon="event_rounded"
                          showDot={false}
                        />
                      ) : null}
                      {item.nextDueMileage != null ? (
                        <StatusBadge
                          label={`At: ${AppFormatters.mileage(item.nextDueMileage)}`}
                          color={AppTheme.secondary}
                          icon="speed_rounded"
                          showDot={false}
                        />
                      ) : null}
                    </View>
                  </>
                ) : null}
              </AppCard>
            </View>
          ))}

          <View style={{ height: 24 }} />
          <Pressable
            onPress={() => setConfirmDelete(true)}
            style={{
              height: 48,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: AppTheme.danger,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <AppIcon
              name="delete_outline_rounded"
              size={18}
              color={AppTheme.danger}
            />
            <AppText
              style={{ color: AppTheme.danger, fontSize: 14, fontWeight: '600' }}
            >
              Delete Service Record
            </AppText>
          </Pressable>
        </ScrollView>
      ) : null}

      <AppDialogModal
        visible={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete Service Record"
        actions={
          <>
            <DialogTextButton
              label="Cancel"
              color={AppTheme.textSecondary}
              onPress={() => setConfirmDelete(false)}
            />
            <DialogTextButton
              label="Delete"
              color="#FFFFFF"
              backgroundColor={AppTheme.danger}
              bold
              onPress={deleteMaintenance}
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
          This will permanently delete this service visit and all its recorded operations.
        </AppText>
      </AppDialogModal>
    </View>
  );
};
