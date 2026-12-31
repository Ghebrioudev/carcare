import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';

import { AppText } from '@/core/components/app-text';
import { PhotoImage } from '@/core/components/photo-image';
import { fuelTypeLabel } from '@/core/constants/fuel-types';
import { AppIcon } from '@/core/icons/app-icon';
import { vehicleDetailHref } from '@/core/navigation/app-routes';
import { AppTheme } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';
import { useSystemInsets } from '@/core/utils/insets';
import { AppFormatters } from '@/core/utils/formatters';
import { AppCard } from '@/core/widgets/app-card';
import { AppEmptyView, AppErrorView } from '@/core/widgets/app-states';
import { ScreenHeader } from '@/core/widgets/main-shell';
import { BottomSheetModal } from '@/core/widgets/material-chrome';
import { PrimaryButton } from '@/core/widgets/primary-button';
import { VehiclesSkeleton } from '@/core/widgets/skeleton-loader';
import { LicensePlateBadge } from '@/core/widgets/status-badge';
import { useVehicles } from '@/features/vehicles/providers/vehicle-provider';
import { Vehicle } from '@/features/vehicles/models/vehicle';

const SORT_OPTIONS = [
  { code: 'latest', label: 'Latest Added' },
  { code: 'brand_asc', label: 'Brand (A - Z)' },
  { code: 'brand_desc', label: 'Brand (Z - A)' },
  { code: 'year_desc', label: 'Newest Years First' },
  { code: 'year_asc', label: 'Oldest Years First' },
  { code: 'mileage_desc', label: 'Highest Mileage' },
  { code: 'mileage_asc', label: 'Lowest Mileage' },
];

/** CarCare application module. */
export const VehiclesScreen: React.FC = () => {
  const provider = useVehicles();
  const insets = useSystemInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSort, setSelectedSort] = useState('latest');
  const [sortSheetOpen, setSortSheetOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = useRef('');
  const sortRef = useRef('latest');

  // Original loads only in initState (plus pull-to-refresh, sort tap, 400ms search debounce).
  useEffect(() => {
    provider.loadVehicles({ search: '', sort: 'latest' }).catch(() => {});
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const debouncedSearch = (value: string) => {
    searchRef.current = value;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      provider
        .loadVehicles({ search: searchRef.current, sort: sortRef.current })
        .catch(() => {});
    }, 400);
  };

  return (
    <View style={{ flex: 1, backgroundColor: AppTheme.canvas }}>
      <View style={{ height: insets.top }} />
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={provider.isLoading}
            colors={[AppTheme.primaryLight]}
            tintColor={AppTheme.primaryLight}
            progressBackgroundColor={AppTheme.surface2}
            onRefresh={() =>
              provider
                .loadVehicles({ search: searchQuery, sort: selectedSort })
                .catch(() => {})
            }
          />
        }
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <ScreenHeader
          title="Garage"
          subtitle="Manage your vehicle collection and service history."
        />
        <View
          style={{
            paddingLeft: 20,
            paddingRight: 20,
            paddingTop: 4,
            paddingBottom: 16,
            flexDirection: 'row',
          }}
        >
          <View
            style={{
              flex: 1,
              height: 48,
              backgroundColor: AppTheme.surface1,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: AppTheme.border,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <View style={{ width: 44, alignItems: 'center', justifyContent: 'center' }}>
              <AppIcon
                name="search_rounded"
                color={AppTheme.textSecondary}
                size={20}
              />
            </View>
            <TextInput
              value={searchQuery}
              onChangeText={(t) => {
                setSearchQuery(t);
                debouncedSearch(t);
              }}
              placeholder="Search brand, model..."
              placeholderTextColor={AppTheme.textMuted}
              style={{
                flex: 1,
                color: AppTheme.textPrimary,
                fontSize: 14,
                includeFontPadding: false,
                paddingRight: 12,
                paddingVertical: 0,
              }}
            />
          </View>
          <View style={{ width: 10 }} />
          <Pressable
            onPress={() => setSortSheetOpen(true)}
            android_ripple={{ color: withAlpha(AppTheme.primary, 0.12) }}
            style={{
              width: 48,
              height: 48,
              backgroundColor: AppTheme.surface1,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: AppTheme.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            accessibilityLabel="Sort vehicles"
          >
            <AppIcon name="tune_rounded" color={AppTheme.textPrimary} size={20} />
          </Pressable>
        </View>

        {provider.isLoading && provider.vehicles.length === 0 ? (
          <VehiclesSkeleton />
        ) : provider.errorMessage != null && provider.vehicles.length === 0 ? (
          <AppErrorView
            message={provider.errorMessage}
            onRetry={() =>
              provider
                .loadVehicles({ search: searchQuery, sort: selectedSort })
                .catch(() => {})
            }
          />
        ) : provider.vehicles.length === 0 ? (
          <AppEmptyView
            title="Your Garage is Empty"
            subtitle="Add your vehicle to start tracking maintenance and health."
            icon="directions_car_filled_rounded"
            action={
              <PrimaryButton
                onPressed={() => router.push('/vehicles/new')}
                label="Add Vehicle"
                icon="add_rounded"
                backgroundColor={AppTheme.primary}
              />
            }
          />
        ) : (
          <View
            style={{
              paddingLeft: 20,
              paddingRight: 20,
              paddingBottom: 120 + insets.bottom,
            }}
          >
            {provider.vehicles.map((vehicle, index) => (
              <View key={vehicle.id} style={{ marginBottom: index < provider.vehicles.length - 1 ? 14 : 0 }}>
                <VehicleCard vehicle={vehicle} />
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <Pressable
        onPress={() => router.push('/vehicles/new')}
        android_ripple={{ color: withAlpha('#FFFFFF', 0.2) }}
        style={{
          position: 'absolute',
          right: 16,
          bottom: 70 + insets.bottom,
          height: 56,
          backgroundColor: AppTheme.primary,
          borderRadius: 20,
          paddingHorizontal: 16,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          elevation: 10,
          shadowColor: AppTheme.primary,
          shadowOpacity: 0.4,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
        }}
        accessibilityLabel="Add Vehicle"
      >
        <AppIcon name="add_rounded" color="#FFFFFF" size={24} />
        <AppText style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>
          Add Vehicle
        </AppText>
      </Pressable>

      <BottomSheetModal
        visible={sortSheetOpen}
        onClose={() => setSortSheetOpen(false)}
      >
        <View
          style={{
            paddingLeft: 16,
            paddingRight: 16,
            paddingTop: 12,
            paddingBottom: 16,
            alignItems: 'center',
          }}
        >
          <View
            style={{
              width: 38,
              height: 4,
              backgroundColor: AppTheme.borderHighlighted,
              borderRadius: 2,
            }}
          />
          <View style={{ height: 18 }} />
          <AppText
            style={{
              color: AppTheme.textPrimary,
              fontSize: 18,
              fontWeight: '800',
            }}
          >
            Sort Vehicles
          </AppText>
          <View style={{ height: 14 }} />
          {SORT_OPTIONS.map((opt) => {
            const isSelected = selectedSort === opt.code;
            return (
              <Pressable
                key={opt.code}
                onPress={() => {
                  setSortSheetOpen(false);
                  setSelectedSort(opt.code);
                  searchRef.current = searchQuery;
                  sortRef.current = opt.code;
                  provider
                    .loadVehicles({ search: searchQuery, sort: opt.code })
                    .catch(() => {});
                }}
                style={{
                  backgroundColor: isSelected ? AppTheme.surface2 : 'transparent',
                  borderRadius: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 14,
                  minHeight: 56,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <AppText
                  style={{
                    color: isSelected ? AppTheme.primaryLight : AppTheme.textPrimary,
                    fontWeight: isSelected ? '700' : '500',
                    fontSize: 14.5,
                  }}
                >
                  {opt.label}
                </AppText>
                {isSelected ? (
                  <AppIcon name="check_rounded" color={AppTheme.primaryLight} size={20} />
                ) : null}
              </Pressable>
            );
          })}
          <View style={{ height: 10 }} />
        </View>
      </BottomSheetModal>
    </View>
  );
};

const VehicleCard: React.FC<{ vehicle: Vehicle }> = ({ vehicle }) => (
  <AppCard padding={16} onTap={() => router.push(vehicleDetailHref(vehicle.id))}>
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <PhotoImage
        uri={vehicle.photoUrl ?? ''}
        cacheKey={
          vehicle.photoUrl != null
            ? `${vehicle.photoUrl}-${vehicle.updatedAt?.getTime() ?? ''}`
            : undefined
        }
        style={{
          width: 72,
          height: 72,
          backgroundColor: '#0E0E12',
          borderRadius: 16,
          overflow: 'hidden',
        }}
        emptyIconColor={vehicle.photoUrl == null ? '#2C2C32' : AppTheme.textMuted}
        emptyIconSize={vehicle.photoUrl == null ? 36 : 34}
      />
      <View style={{ width: 14 }} />
      <View style={{ flex: 1, alignItems: 'flex-start' }}>
        <AppText
          style={{
            fontSize: 17,
            fontWeight: '800',
            color: AppTheme.textPrimary,
            letterSpacing: -0.3,
          }}
          numberOfLines={1}
        >
          {vehicle.displayName}
        </AppText>
        <View style={{ height: 4 }} />
        <AppText
          style={{ color: AppTheme.textSecondary, fontSize: 12.5 }}
        >
          {`${vehicle.year} · ${fuelTypeLabel(vehicle.fuelType)}`}
        </AppText>
        <View style={{ height: 8 }} />
        <LicensePlateBadge plate={vehicle.licensePlate} height={24} />
      </View>
      <AppIcon name="chevron_right_rounded" color={AppTheme.textMuted} size={22} />
    </View>
    <View style={{ height: 14 }} />
    <View style={{ height: 1, backgroundColor: AppTheme.border }} />
    <View style={{ height: 10 }} />
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <AppIcon name="speed_rounded" size={14} color={AppTheme.primaryLight} />
        <View style={{ width: 6 }} />
        <AppText
          style={{
            color: AppTheme.textPrimary,
            fontSize: 13,
            fontWeight: '700',
          }}
        >
          {AppFormatters.mileage(vehicle.currentMileage)}
        </AppText>
      </View>
      {vehicle.maintenancesCount != null ? (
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
              fontSize: 11.5,
              fontWeight: '600',
            }}
          >
            {`${vehicle.maintenancesCount} records`}
          </AppText>
        </View>
      ) : null}
    </View>
  </AppCard>
);
