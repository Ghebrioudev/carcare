import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { AppText } from '@/core/components/app-text';
import { PhotoImage } from '@/core/components/photo-image';
import { Box } from '@/core/components/box';
import { fuelTypeLabel } from '@/core/constants/fuel-types';
import { useRepositories } from '@/core/di/app-providers';
import { ApiException } from '@/core/network/api-exception';
import { AppIcon } from '@/core/icons/app-icon';
import {
  maintenanceListHref,
  maintenanceNewHref,
  vehicleEditHref,
} from '@/core/navigation/app-routes';
import { AppTheme } from '@/core/theme/theme';
import { useSystemInsets } from '@/core/utils/insets';
import { AppFormatters } from '@/core/utils/formatters';
import { AppErrorView, AppLoadingOverlay } from '@/core/widgets/app-states';
import {
  AppDialogModal,
  DialogTextButton,
} from '@/core/widgets/material-chrome';
import { GlassButton, PrimaryButton } from '@/core/widgets/primary-button';
import { useSnackBar } from '@/core/widgets/snackbar-host';
import { LicensePlateBadge, MetricTile } from '@/core/widgets/status-badge';
import { Vehicle } from '@/features/vehicles/models/vehicle';
import { useVehicles } from '@/features/vehicles/providers/vehicle-provider';

/** CarCare application module. */
export const VehicleDetailScreen: React.FC<{ vehicleId: number }> = ({
  vehicleId,
}) => {
  const { vehicleRepository } = useRepositories();
  const provider = useVehicles();
  const { showSnackBar } = useSnackBar();
  const insets = useSystemInsets();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const mountedRef = useRef(true);
  const focusCount = useRef(0);

  const loadVehicle = useCallback(async () => {
    await Promise.resolve();
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const result = await vehicleRepository.fetchById(vehicleId);
      if (mountedRef.current) {
        setVehicle(result);
        setIsLoading(false);
      }
    } catch (error) {
      if (mountedRef.current) {
        setErrorMessage(error instanceof ApiException ? error.message : String(error));
        setIsLoading(false);
      }
    }
  }, [vehicleRepository, vehicleId]);

  useEffect(() => {
    mountedRef.current = true;
    const timer = setTimeout(() => {
      loadVehicle().catch(() => {});
    }, 0);
    return () => {
      clearTimeout(timer);
      mountedRef.current = false;
    };
  }, [loadVehicle]);

  // Original reloads after the edit push resolves (not on every focus).
  useFocusEffect(
    useCallback(() => {
      focusCount.current += 1;
      if (focusCount.current > 1) loadVehicle().catch(() => {});
    }, [loadVehicle]),
  );

  const deleteVehicle = async () => {
    setConfirmDelete(false);
    const success = await provider.deleteVehicle(vehicleId);
    if (success) {
      router.replace('/vehicles');
    } else {
      showSnackBar(provider.errorMessage ?? 'Delete failed');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: AppTheme.canvas }}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        stickyHeaderIndices={[0]}
      >
        <View
          style={{
            height: insets.top,
            backgroundColor: AppTheme.canvas,
          }}
        />
        <View
          style={{
            height: 300 - insets.top,
            backgroundColor: '#0C0C0E',
            position: 'relative',
          }}
        >
          {vehicle?.photoUrl != null ? (
            <PhotoImage
              uri={vehicle.photoUrl}
              cacheKey={`${vehicle.photoUrl}-${vehicle.updatedAt?.getTime() ?? ''}`}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
              emptyIconSize={96}
              emptyIconColor="#2C2C32"
            />
          ) : (
            <View
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AppIcon
                name="directions_car_rounded"
                size={100}
                color="#24242A"
              />
            </View>
          )}
          <Box
            gradient={{
              colors: ['rgba(0,0,0,0.45)', 'transparent', AppTheme.canvas],
              start: { x: 0.5, y: 0 },
              end: { x: 0.5, y: 1 },
              locations: [0, 0.4, 1],
            }}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <View
            pointerEvents="box-none"
            style={{
              position: 'absolute',
              top: 8,
              left: 8,
              right: 8,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Pressable
              onPress={() => router.back()}
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: 'rgba(0,0,0,0.54)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              accessibilityLabel="Back"
            >
              <AppIcon
                name="arrow_back_ios_new_rounded"
                color="#FFFFFF"
                size={18}
              />
            </Pressable>
            {vehicle != null ? (
              <Pressable
                onPress={() => router.push(vehicleEditHref(vehicleId))}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: 'rgba(0,0,0,0.54)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                accessibilityLabel="Edit vehicle"
              >
                <AppIcon name="edit_outlined" color="#FFFFFF" size={20} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {isLoading ? (
          <AppLoadingOverlay message="Loading vehicle profile..." />
        ) : errorMessage != null ? (
          <AppErrorView message={errorMessage} onRetry={loadVehicle} />
        ) : vehicle != null ? (
          <View style={{ paddingHorizontal: 20, paddingBottom: 80 + insets.bottom }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: 12,
              }}
            >
              <View style={{ flex: 1 }}>
                <AppText
                  style={{
                    fontSize: 26,
                    fontWeight: '800',
                    color: AppTheme.textPrimary,
                    letterSpacing: -0.4,
                  }}
                  numberOfLines={1}
                >
                  {vehicle.displayName}
                </AppText>
              </View>
              <View style={{ width: 12 }} />
              <LicensePlateBadge plate={vehicle.licensePlate} />
            </View>
            <View style={{ height: 6 }} />
            <AppText
              style={{
                color: AppTheme.textSecondary,
                fontSize: 14,
                fontWeight: '500',
              }}
            >
              {`${vehicle.year} · ${fuelTypeLabel(vehicle.fuelType)}`}
            </AppText>

            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 12,
                paddingTop: 20,
              }}
            >
              <View style={{ width: '48%', alignItems: 'flex-start' }}>
                <MetricTile
                  label="Odometer"
                  value={AppFormatters.mileage(vehicle.currentMileage)}
                  icon="speed_rounded"
                  accentColor={AppTheme.primaryLight}
                />
              </View>
              <View style={{ width: '48%', alignItems: 'flex-start' }}>
                <MetricTile
                  label="Model Year"
                  value={`${vehicle.year}`}
                  icon="calendar_today_rounded"
                  accentColor={AppTheme.secondary}
                />
              </View>
              <View style={{ width: '48%', alignItems: 'flex-start' }}>
                <MetricTile
                  label="Fuel System"
                  value={fuelTypeLabel(vehicle.fuelType)}
                  icon="local_gas_station_rounded"
                  accentColor={AppTheme.warning}
                />
              </View>
              <View style={{ width: '48%', alignItems: 'flex-start' }}>
                <MetricTile
                  label="Service Visits"
                  value={`${vehicle.maintenancesCount ?? 0}`}
                  icon="build_rounded"
                  accentColor="#A855F7"
                />
              </View>
            </View>

            <View style={{ height: 24 }} />
            <PrimaryButton
              onPressed={() => router.push(maintenanceNewHref(vehicleId))}
              label="Log Service Visit"
              icon="add_rounded"
            />
            <View style={{ height: 12 }} />
            <GlassButton
              onPressed={() => router.push(maintenanceListHref(vehicleId))}
              label="View Service History"
              icon="history_rounded"
            />

            <View style={{ height: 32 }} />
            <Pressable
              onPress={() => setConfirmDelete(true)}
              style={{
                height: 50,
                borderRadius: 16,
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
                Delete Vehicle from Garage
              </AppText>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>

      <AppDialogModal
        visible={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete Vehicle"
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
              onPress={deleteVehicle}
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
          This will permanently erase this vehicle and all associated service records. This action cannot be undone.
        </AppText>
      </AppDialogModal>
    </View>
  );
};
