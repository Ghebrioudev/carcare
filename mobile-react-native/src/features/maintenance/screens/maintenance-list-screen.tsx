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
import { useRepositories } from '@/core/di/app-providers';
import { AppIcon } from '@/core/icons/app-icon';
import {
  maintenanceDetailHref,
  maintenanceNewHref,
} from '@/core/navigation/app-routes';
import { AppTheme } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';
import { useSystemInsets } from '@/core/utils/insets';
import { AppFormatters } from '@/core/utils/formatters';
import { AppCard } from '@/core/widgets/app-card';
import { AppEmptyView, AppErrorView } from '@/core/widgets/app-states';
import { BottomSheetModal } from '@/core/widgets/material-chrome';
import { MaintenanceSkeleton } from '@/core/widgets/skeleton-loader';
import { MaintenanceType } from '@/features/maintenance/models/maintenance-type';
import { useMaintenances } from '@/features/maintenance/providers/maintenance-provider';

const SORT_OPTIONS = [
  { code: 'date_desc', label: 'Newest Date' },
  { code: 'date_asc', label: 'Oldest Date' },
  { code: 'cost_desc', label: 'Highest Cost' },
  { code: 'cost_asc', label: 'Lowest Cost' },
  { code: 'mileage_desc', label: 'Highest Mileage' },
  { code: 'mileage_asc', label: 'Lowest Mileage' },
];

/** CarCare application module. */
export const MaintenanceListScreen: React.FC<{ vehicleId: number }> = ({
  vehicleId,
}) => {
  const provider = useMaintenances();
  const { maintenanceTypeRepository } = useRepositories();
  const insets = useSystemInsets();
  const [types, setTypes] = useState<MaintenanceType[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null);
  const [selectedSort, setSelectedSort] = useState('date_desc');
  const [sheetOpen, setSheetOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = useRef('');

  const loadData = (opts?: {
    search?: string;
    type?: string | null;
    sort?: string;
  }) => {
    provider
      .loadByVehicle(vehicleId, {
        search: opts?.search ?? searchRef.current,
        type: opts?.type !== undefined ? opts.type : selectedTypeId,
        sort: opts?.sort ?? selectedSort,
      })
      .catch(() => {});
  };

  useEffect(() => {
    let cancelled = false;
    maintenanceTypeRepository
      .fetchAll()
      .then((result) => {
        if (!cancelled) setTypes(result);
      })
      .catch(() => {});
    // Original loads data in a post-frame callback on mount only.
    loadData();
    return () => {
      cancelled = true;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicleId]);

  const debouncedSearch = (value: string) => {
    searchRef.current = value;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => loadData(), 400);
  };

  const hasActiveFilters = selectedTypeId != null || selectedSort !== 'date_desc';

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
          Service History
        </AppText>
      </View>

      <View
        style={{
          paddingLeft: 20,
          paddingRight: 20,
          paddingTop: 8,
          paddingBottom: 12,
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
            <AppIcon name="search_rounded" color={AppTheme.textSecondary} size={20} />
          </View>
          <TextInput
            value={searchQuery}
            onChangeText={(value) => {
              setSearchQuery(value);
              debouncedSearch(value);
            }}
            placeholder="Search notes, garage..."
            placeholderTextColor={AppTheme.textMuted}
            style={{
              flex: 1,
              color: AppTheme.textPrimary,
              fontSize: 14,
              paddingVertical: 0,
              paddingRight: 12,
            }}
          />
        </View>
        <View style={{ width: 10 }} />
        <Pressable
          onPress={() => setSheetOpen(true)}
          style={{
            width: 48,
            height: 48,
            backgroundColor: hasActiveFilters
              ? withAlpha(AppTheme.primary, 0.15)
              : AppTheme.surface1,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: hasActiveFilters ? AppTheme.primaryLight : AppTheme.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          accessibilityLabel="Filters and sorting"
        >
          <AppIcon
            name="tune_rounded"
            color={hasActiveFilters ? AppTheme.primaryLight : AppTheme.textPrimary}
            size={20}
          />
        </Pressable>
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={provider.isLoading}
            colors={[AppTheme.primaryLight]}
            tintColor={AppTheme.primaryLight}
            progressBackgroundColor={AppTheme.surface2}
            onRefresh={() => loadData()}
          />
        }
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {provider.isLoading && provider.maintenances.length === 0 ? (
          <MaintenanceSkeleton />
        ) : provider.errorMessage != null && provider.maintenances.length === 0 ? (
          <View style={{ height: 320 }}>
            <AppErrorView
              message={provider.errorMessage}
              onRetry={() =>
                provider.loadByVehicle(vehicleId).catch(() => {})
              }
            />
          </View>
        ) : provider.maintenances.length === 0 ? (
          <View style={{ height: 380 }}>
            <AppEmptyView
              title="No Service Records"
              subtitle="Log your first garage visit to track repairs and parts."
              icon="build_circle_outlined"
              action={
                <Pressable
                  onPress={() => router.push(maintenanceNewHref(vehicleId))}
                  style={{
                    height: 40,
                    backgroundColor: AppTheme.primary,
                    borderRadius: 8,
                    paddingHorizontal: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <AppIcon name="add_rounded" size={18} color="#FFFFFF" />
                  <AppText
                    style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600' }}
                  >
                    Log First Visit
                  </AppText>
                </Pressable>
              }
            />
          </View>
        ) : (
          <View
            style={{
              paddingLeft: 20,
              paddingRight: 20,
              paddingTop: 4,
              paddingBottom: 120 + insets.bottom,
              gap: 12,
            }}
          >
            {provider.maintenances.map((maintenance) => (
              <AppCard
                key={maintenance.id}
                padding={16}
                onTap={() => router.push(maintenanceDetailHref(maintenance.id))}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      backgroundColor: AppTheme.surface2,
                      borderRadius: 14,
                      borderWidth: 1,
                      borderColor: AppTheme.border,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <AppIcon
                      name="build_rounded"
                      color={AppTheme.primaryLight}
                      size={20}
                    />
                  </View>
                  <View style={{ width: 14 }} />
                  <View style={{ flex: 1, alignItems: 'flex-start' }}>
                    <AppText
                      style={{
                        fontSize: 15,
                        fontWeight: '700',
                        color: AppTheme.textPrimary,
                        letterSpacing: -0.2,
                      }}
                    >
                      {AppFormatters.date(maintenance.performedAt)}
                    </AppText>
                    <View style={{ height: 4 }} />
                    <AppText
                      style={{ color: AppTheme.textSecondary, fontSize: 12.5 }}
                    >
                      {`${AppFormatters.mileage(maintenance.mileage)} · ${maintenance.items.length} operation(s)`}
                    </AppText>
                    {maintenance.garageName != null &&
                    maintenance.garageName.length > 0 ? (
                      <>
                        <View style={{ height: 2 }} />
                        <AppText
                          style={{ color: AppTheme.textMuted, fontSize: 11.5 }}
                        >
                          {maintenance.garageName}
                        </AppText>
                      </>
                    ) : null}
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <AppText
                      style={{
                        color: '#FFFFFF',
                        fontSize: 15.5,
                        fontWeight: '800',
                        letterSpacing: -0.3,
                      }}
                    >
                      {AppFormatters.currency(maintenance.totalCost)}
                    </AppText>
                    <View style={{ height: 4 }} />
                    <AppIcon
                      name="chevron_right_rounded"
                      color={AppTheme.textMuted}
                      size={18}
                    />
                  </View>
                </View>
              </AppCard>
            ))}
          </View>
        )}
      </ScrollView>

      <Pressable
        onPress={() => router.push(maintenanceNewHref(vehicleId))}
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
        accessibilityLabel="Log Service Visit"
      >
        <AppIcon name="add_rounded" color="#FFFFFF" size={24} />
        <AppText style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>
          Log Service Visit
        </AppText>
      </Pressable>

      <BottomSheetModal visible={sheetOpen} onClose={() => setSheetOpen(false)}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 }}>
          <View style={{ alignItems: 'center' }}>
            <View
              style={{
                width: 38,
                height: 4,
                backgroundColor: AppTheme.borderHighlighted,
                borderRadius: 2,
              }}
            />
          </View>
          <View style={{ height: 18 }} />
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <AppText style={{ color: AppTheme.textPrimary, fontSize: 19, fontWeight: '800' }}>
              Filters &amp; Sorting
            </AppText>
            <Pressable
              onPress={() => {
                setSelectedTypeId(null);
                setSelectedSort('date_desc');
                loadData({ type: null, sort: 'date_desc' });
                setSheetOpen(false);
              }}
              hitSlop={8}
            >
              <AppText style={{ color: AppTheme.primaryLight, fontSize: 14 }}>
                Reset All
              </AppText>
            </Pressable>
          </View>
          <View style={{ height: 12 }} />
          <View style={{ height: 1, backgroundColor: AppTheme.border }} />
          <View style={{ height: 16 }} />
          <AppText style={{ color: AppTheme.textPrimary, fontSize: 15, fontWeight: '700' }}>
            Sort Records
          </AppText>
          <View style={{ height: 10 }} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {SORT_OPTIONS.map((opt) => (
              <ChoiceChip
                key={opt.code}
                label={opt.label}
                selected={selectedSort === opt.code}
                onPress={() => {
                  setSelectedSort(opt.code);
                  loadData({ sort: opt.code });
                }}
              />
            ))}
          </View>
          <View style={{ height: 24 }} />
          <AppText style={{ color: AppTheme.textPrimary, fontSize: 15, fontWeight: '700' }}>
            Service Category
          </AppText>
          <View style={{ height: 10 }} />
          {types.length === 0 ? (
            <AppText style={{ color: AppTheme.textMuted, fontSize: 14 }}>
              No categories found
            </AppText>
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {types.map((type) => {
                const isSelected = selectedTypeId === `${type.id}`;
                return (
                  <ChoiceChip
                    key={type.id}
                    label={type.name}
                    selected={isSelected}
                    onPress={() => {
                      const next = isSelected ? null : `${type.id}`;
                      setSelectedTypeId(next);
                      loadData({ type: next });
                    }}
                  />
                );
              })}
            </View>
          )}
          <View style={{ height: 32 }} />
          <Pressable
            onPress={() => setSheetOpen(false)}
            style={{
              height: 44,
              backgroundColor: AppTheme.primary,
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AppText style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600' }}>
              Apply Filters
            </AppText>
          </Pressable>
        </ScrollView>
      </BottomSheetModal>
    </View>
  );
};

const ChoiceChip: React.FC<{
  label: string;
  selected: boolean;
  onPress: () => void;
}> = ({ label, selected, onPress }) => (
  <Pressable
    onPress={onPress}
    style={{
      paddingHorizontal: 14,
      paddingVertical: 8,
      backgroundColor: selected
        ? withAlpha(AppTheme.primary, 0.25)
        : AppTheme.surface2,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: selected ? AppTheme.primaryLight : AppTheme.border,
    }}
  >
    <AppText
      style={{
        color: selected ? AppTheme.primaryLight : AppTheme.textPrimary,
        fontWeight: selected ? '700' : '500',
        fontSize: 13,
      }}
    >
      {label}
    </AppText>
  </Pressable>
);
