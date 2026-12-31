import React, { useEffect, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Path, Stop } from 'react-native-svg';
import { router } from 'expo-router';

import { AppText } from '@/core/components/app-text';
import { Box } from '@/core/components/box';
import { PhotoImage } from '@/core/components/photo-image';
import { fuelTypeLabel } from '@/core/constants/fuel-types';
import { AppIcon } from '@/core/icons/app-icon';
import { maintenanceDetailHref, maintenanceNewHref, vehicleDetailHref } from '@/core/navigation/app-routes';
import { AppTheme, Gradients } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';
import { useSystemInsets } from '@/core/utils/insets';
import { AppFormatters } from '@/core/utils/formatters';
import { AppCard, SectionHeader } from '@/core/widgets/app-card';
import { AppErrorView } from '@/core/widgets/app-states';
import { GlassCard } from '@/core/widgets/glass-card';
import { PrimaryButton } from '@/core/widgets/primary-button';
import { DashboardSkeleton } from '@/core/widgets/skeleton-loader';
import { LicensePlateBadge, StatusBadge } from '@/core/widgets/status-badge';
import { useAuth } from '@/features/auth/providers/auth-provider';
import {
  CategoryCost,
  MonthlyCost,
  NextReminder,
} from '@/features/dashboard/models/dashboard-data';
import { useDashboard } from '@/features/dashboard/providers/dashboard-provider';
import { Maintenance } from '@/features/maintenance/models/maintenance';
import { Vehicle } from '@/features/vehicles/models/vehicle';
import { useVehicles } from '@/features/vehicles/providers/vehicle-provider';

/** CarCare application module. */
export const DashboardScreen: React.FC = () => {
  const auth = useAuth();
  const dashboard = useDashboard();
  const vehicleProv = useVehicles();
  const insets = useSystemInsets();
  const [selectedVehicleIndex, setSelectedVehicleIndex] = useState(0);

  const refresh = async () => {
    await Promise.all([
      dashboard.loadDashboard(),
      vehicleProv.loadVehicles(),
    ]);
  };

  // Original loads both providers in a post-frame callback on mount only.
  useEffect(() => {
    dashboard.loadDashboard().catch(() => {});
    vehicleProv.loadVehicles().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasVehicles = vehicleProv.vehicles.length > 0;
  const selectedVehicle = hasVehicles
    ? vehicleProv.vehicles[
        Math.min(Math.max(selectedVehicleIndex, 0), vehicleProv.vehicles.length - 1)
      ]
    : null;

  return (
    <View style={{ flex: 1, backgroundColor: AppTheme.canvas }}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={dashboard.isLoading}
            colors={[AppTheme.primaryLight]}
            tintColor={AppTheme.primaryLight}
            progressBackgroundColor={AppTheme.surface2}
            onRefresh={() => refresh().catch(() => {})}
          />
        }
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={{ height: insets.top }} />
        <View
          style={{
            paddingLeft: 20,
            paddingRight: 20,
            paddingTop: 16,
            paddingBottom: 12,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View style={{ alignItems: 'flex-start' }}>
            <AppText
              style={{
                color: AppTheme.textMuted,
                fontSize: 12,
                fontWeight: '700',
                letterSpacing: 1.5,
                textTransform: 'uppercase',
              }}
            >
              {`HELLO, ${auth.user?.name.split(' ')[0].toUpperCase() ?? 'DRIVER'}`}
            </AppText>
            <View style={{ height: 4 }} />
            <AppText
              style={{
                fontSize: 24,
                fontWeight: '800',
                color: AppTheme.textPrimary,
                letterSpacing: -0.4,
              }}
            >
              Vehicle Dashboard
            </AppText>
          </View>
          <Pressable
            onPress={() => router.replace('/reminders')}
            style={{
              width: 44,
              height: 44,
              backgroundColor: AppTheme.surface1,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: AppTheme.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            accessibilityLabel="Reminders"
          >
            <AppIcon
              name="notifications_outlined"
              color={AppTheme.textPrimary}
              size={22}
            />
            {dashboard.data?.nextReminder != null ? (
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  top: 10,
                  right: 11,
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: AppTheme.warning,
                }}
              />
            ) : null}
          </Pressable>
        </View>

        {dashboard.isLoading && dashboard.data == null ? (
          <DashboardSkeleton />
        ) : dashboard.errorMessage != null && dashboard.data == null ? (
          <AppErrorView message={dashboard.errorMessage} onRetry={refresh} />
        ) : dashboard.data != null ? (
          <View>
            <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
              {hasVehicles && selectedVehicle != null ? (
                <VehicleHeroShowcase
                  vehicle={selectedVehicle}
                  vehicles={vehicleProv.vehicles}
                  selectedIndex={selectedVehicleIndex}
                  onSelectVehicle={setSelectedVehicleIndex}
                />
              ) : (
                <EmptyVehicleHero />
              )}
            </View>

            {dashboard.data.nextReminder != null ? (
              <View style={{ paddingHorizontal: 20, paddingBottom: 16 }}>
                <NextReminderCard reminder={dashboard.data.nextReminder} />
              </View>
            ) : null}

            <View style={{ paddingHorizontal: 20, paddingBottom: 18 }}>
              <QuickActionsRow selectedVehicleId={selectedVehicle?.id} />
            </View>

            <View style={{ paddingHorizontal: 20, paddingBottom: 18 }}>
              <SpendingAnalyticsCard
                totalCost={dashboard.data.totalCost}
                monthlyCosts={dashboard.data.monthlyCosts}
                categoryCosts={dashboard.data.categoryCosts}
              />
            </View>

            <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 }}>
              <SectionHeader title="Recent Service History" />
            </View>

            {dashboard.data.recentMaintenances.length === 0 ? (
              <View style={{ paddingHorizontal: 20, paddingBottom: 120 + insets.bottom }}>
                <GlassCard padding={28}>
                  <View style={{ alignItems: 'center' }}>
                    <View
                      style={{
                        width: 52,
                        height: 52,
                        backgroundColor: AppTheme.surface2,
                        borderRadius: 26,
                        borderWidth: 1,
                        borderColor: AppTheme.border,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <AppIcon
                        name="build_circle_outlined"
                        color={AppTheme.textMuted}
                        size={28}
                      />
                    </View>
                    <View style={{ height: 14 }} />
                    <AppText
                      style={{
                        color: AppTheme.textPrimary,
                        fontWeight: '700',
                        fontSize: 15,
                      }}
                    >
                      No maintenance logs yet
                    </AppText>
                    <View style={{ height: 4 }} />
                    <AppText
                      style={{
                        color: AppTheme.textSecondary,
                        fontSize: 13,
                        textAlign: 'center',
                      }}
                    >
                      Log your garage visits to unlock maintenance telemetry.
                    </AppText>
                  </View>
                </GlassCard>
              </View>
            ) : (
              <View
                style={{
                  paddingHorizontal: 20,
                  paddingBottom: 120 + insets.bottom,
                  gap: 10,
                }}
              >
                {dashboard.data.recentMaintenances.map((maintenance) => (
                  <RecentMaintenanceTile
                    key={maintenance.id}
                    maintenance={maintenance}
                  />
                ))}
              </View>
            )}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
};

const VehicleHeroShowcase: React.FC<{
  vehicle: Vehicle;
  vehicles: Vehicle[];
  selectedIndex: number;
  onSelectVehicle: (index: number) => void;
}> = ({ vehicle, vehicles, selectedIndex, onSelectVehicle }) => (
  <Box
    color="#1B1B20"
    gradient={{
      colors: ['#1B1B20', '#101013'],
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    }}
    style={{
      borderRadius: 26,
      borderWidth: 1,
      borderColor: '#33FFFFFF',
      shadowColor: '#000000DA',
      shadowOpacity: 1,
      shadowRadius: 28,
      shadowOffset: { width: 0, height: 10 },
      elevation: 12,
    }}
  >
    {vehicles.length > 1 ? (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, gap: 8 }}
      >
        {vehicles.map((v, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <Pressable
              key={v.id}
              onPress={() => onSelectVehicle(idx)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 5,
                backgroundColor: isSelected
                  ? withAlpha(AppTheme.primary, 0.2)
                  : AppTheme.surface1,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: isSelected ? AppTheme.primaryLight : AppTheme.border,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <AppIcon
                name="directions_car_rounded"
                size={14}
                color={isSelected ? AppTheme.primaryLight : AppTheme.textSecondary}
              />
              <View style={{ width: 6 }} />
              <AppText
                style={{
                  color: isSelected ? '#FFFFFF' : AppTheme.textSecondary,
                  fontSize: 12,
                  fontWeight: isSelected ? '700' : '500',
                }}
              >
                {v.displayName}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
    ) : null}

    <View style={{ padding: 18, alignItems: 'stretch' }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
        }}
      >
        <View style={{ flex: 1, alignItems: 'flex-start' }}>
          <AppText
            style={{
              fontSize: 22,
              fontWeight: '800',
              color: AppTheme.textPrimary,
              letterSpacing: -0.4,
            }}
            numberOfLines={1}
          >
            {vehicle.displayName}
          </AppText>
          <View style={{ height: 4 }} />
          <AppText
            style={{
              color: AppTheme.textSecondary,
              fontSize: 13,
              fontWeight: '500',
            }}
          >
            {`${vehicle.year} · ${fuelTypeLabel(vehicle.fuelType)}`}
          </AppText>
        </View>
        <View style={{ width: 12 }} />
        <StatusBadge label="ACTIVE" color={AppTheme.primaryLight} showDot />
      </View>

      <View style={{ height: 16 }} />
      <Pressable
        onPress={() => router.push(vehicleDetailHref(vehicle.id))}
        style={{
          height: 150,
          width: '100%',
          backgroundColor: '#0E0E12',
          borderRadius: 18,
          borderWidth: 1,
          borderColor: '#1FFFFFFF',
          overflow: 'hidden',
        }}
        accessibilityLabel="Open vehicle specs"
      >
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            alignSelf: 'center',
            top: 45,
            width: 120,
            height: 60,
            borderRadius: 30,
            backgroundColor: withAlpha(AppTheme.primary, 0.09),
          }}
        />
        <PhotoImage
          uri={vehicle.photoUrl ?? ''}
          cacheKey={
            vehicle.photoUrl != null
              ? `${vehicle.photoUrl}-${vehicle.updatedAt?.getTime() ?? ''}`
              : undefined
          }
          style={{ width: '100%', height: '100%' }}
          emptyIconSize={vehicle.photoUrl == null ? 76 : 72}
          emptyIconColor={vehicle.photoUrl == null ? '#2C2C32' : AppTheme.textMuted}
        />
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            bottom: 10,
            right: 12,
            paddingHorizontal: 10,
            paddingVertical: 4,
            backgroundColor: 'rgba(0,0,0,0.65)',
            borderRadius: 12,
            borderWidth: 0.8,
            borderColor: '#26FFFFFF',
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          <AppText style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '600' }}>
            Specs
          </AppText>
          <View style={{ width: 4 }} />
          <AppIcon
            name="arrow_forward_ios_rounded"
            color="#FFFFFF"
            size={10}
          />
        </View>
      </Pressable>

      <View style={{ height: 16 }} />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <LicensePlateBadge plate={vehicle.licensePlate} />
        <View
          style={{
            paddingHorizontal: 12,
            paddingVertical: 6,
            backgroundColor: AppTheme.surface1,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: AppTheme.border,
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          <AppIcon name="speed_rounded" size={15} color={AppTheme.primaryLight} />
          <View style={{ width: 6 }} />
          <AppText
            style={{
              color: AppTheme.textPrimary,
              fontSize: 13.5,
              fontWeight: '800',
              letterSpacing: -0.2,
            }}
          >
            {AppFormatters.mileage(vehicle.currentMileage)}
          </AppText>
        </View>
      </View>
    </View>
  </Box>
);

const EmptyVehicleHero: React.FC = () => (
  <GlassCard padding={24}>
    <View style={{ alignItems: 'center' }}>
      <View
        style={{
          width: 64,
          height: 64,
          backgroundColor: AppTheme.surface2,
          borderRadius: 32,
          borderWidth: 1,
          borderColor: AppTheme.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AppIcon
          name="directions_car_filled_rounded"
          color={AppTheme.primaryLight}
          size={32}
        />
      </View>
      <View style={{ height: 16 }} />
      <AppText
        style={{
          fontSize: 18,
          fontWeight: '800',
          color: AppTheme.textPrimary,
        }}
      >
        No Vehicle Registered
      </AppText>
      <View style={{ height: 6 }} />
      <AppText
        style={{
          color: AppTheme.textSecondary,
          fontSize: 13,
          textAlign: 'center',
        }}
      >
        Add your car to track mileage, service history, and health alerts.
      </AppText>
      <View style={{ height: 18 }} />
      <PrimaryButton
        onPressed={() => router.push('/vehicles/new')}
        label="Add Vehicle"
        icon="add_rounded"
        height={48}
      />
    </View>
  </GlassCard>
);

const BadgePill: React.FC<{ icon: string; text: string }> = ({ icon, text }) => (
  <View
    style={{
      paddingHorizontal: 8,
      paddingVertical: 3,
      backgroundColor: 'rgba(255,255,255,0.08)',
      borderRadius: 8,
      flexDirection: 'row',
      alignItems: 'center',
    }}
  >
    <AppIcon name={icon} size={12} color="rgba(255,255,255,0.7)" />
    <View style={{ width: 5 }} />
    <AppText
      style={{ color: '#FFFFFF', fontSize: 11.5, fontWeight: '600' }}
    >
      {text}
    </AppText>
  </View>
);

const NextReminderCard: React.FC<{ reminder: NextReminder }> = ({ reminder }) => (
  <Box
    color="#262010"
    gradient={{
      colors: ['#262010', '#14120B'],
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    }}
    style={{
      padding: 18,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: withAlpha(AppTheme.warning, 0.35),
      shadowColor: '#000000',
      shadowOpacity: 0.34,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 6 },
      elevation: 8,
      flexDirection: 'row',
      alignItems: 'center',
    }}
  >
    <View
      style={{
        width: 46,
        height: 46,
        backgroundColor: withAlpha(AppTheme.warning, 0.15),
        borderRadius: 23,
        borderWidth: 1,
        borderColor: withAlpha(AppTheme.warning, 0.3),
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <AppIcon
        name="notifications_active_rounded"
        color={AppTheme.warning}
        size={22}
      />
    </View>
    <View style={{ width: 14 }} />
    <View style={{ flex: 1, alignItems: 'flex-start' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <AppText
          style={{
            color: AppTheme.warning,
            fontSize: 10.5,
            fontWeight: '800',
            letterSpacing: 1.2,
          }}
        >
          NEXT SERVICE DUE
        </AppText>
        <View
          style={{
            paddingHorizontal: 7,
            paddingVertical: 2,
            backgroundColor: withAlpha(AppTheme.warning, 0.2),
            borderRadius: 6,
          }}
        >
          <AppText
            style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '700' }}
          >
            {reminder.vehicle.displayName}
          </AppText>
        </View>
      </View>
      <View style={{ height: 4 }} />
      <AppText
        style={{
          color: '#FFFFFF',
          fontSize: 16,
          fontWeight: '800',
          letterSpacing: -0.2,
        }}
      >
        {reminder.maintenanceType}
      </AppText>
      <View style={{ height: 8 }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {reminder.nextDueDate != null ? (
          <BadgePill
            icon="calendar_today_rounded"
            text={AppFormatters.date(reminder.nextDueDate)}
          />
        ) : null}
        {reminder.nextDueMileage != null ? (
          <BadgePill
            icon="speed_rounded"
            text={AppFormatters.mileage(reminder.nextDueMileage)}
          />
        ) : null}
      </View>
    </View>
    <Pressable
      onPress={() => router.replace('/reminders')}
      hitSlop={8}
      style={{ padding: 8 }}
      accessibilityLabel="View reminders"
    >
      <AppIcon name="chevron_right_rounded" color={AppTheme.warning} size={24} />
    </Pressable>
  </Box>
);

const QuickActionsRow: React.FC<{ selectedVehicleId?: number }> = ({
  selectedVehicleId,
}) => {
  const actions = [
    {
      icon: 'build_rounded',
      label: 'Add Visit',
      color: AppTheme.primaryLight,
      onTap: () => {
        if (selectedVehicleId != null) {
          router.push(maintenanceNewHref(selectedVehicleId));
        } else {
          router.replace('/vehicles');
        }
      },
    },
    {
      icon: 'directions_car_rounded',
      label: 'Garage',
      color: AppTheme.secondary,
      onTap: () => router.replace('/vehicles'),
    },
    {
      icon: 'notifications_active_rounded',
      label: 'Reminders',
      color: AppTheme.warning,
      onTap: () => router.replace('/reminders'),
    },
    {
      icon: 'auto_awesome_rounded',
      label: 'AI Care',
      color: '#A855F7',
      onTap: () => router.replace('/chat'),
    },
  ];
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {actions.map((action) => (
        <View key={action.label} style={{ flex: 1 }}>
          <ActionItem {...action} />
        </View>
      ))}
    </View>
  );
};

const ActionItem: React.FC<{
  icon: string;
  label: string;
  color: string;
  onTap: () => void;
}> = ({ icon, label, color, onTap }) => (
  <Pressable
    onPress={onTap}
    style={{
      paddingVertical: 14,
      backgroundColor: AppTheme.surface1,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: AppTheme.border,
      alignItems: 'center',
      shadowColor: '#000000',
      shadowOpacity: 0.22,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 6,
    }}
  >
    <View
      style={{
        width: 38,
        height: 38,
        backgroundColor: withAlpha(color, 0.12),
        borderRadius: 19,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <AppIcon name={icon} color={color} size={19} />
    </View>
    <View style={{ height: 8 }} />
    <AppText
      numberOfLines={1}
      style={{
        color: AppTheme.textPrimary,
        fontSize: 11.5,
        fontWeight: '700',
      }}
    >
      {label}
    </AppText>
  </Pressable>
);

/** SVG redraw of fl_chart BarChart (intended difference: react-native-svg). */
const SpendingBarChart: React.FC<{ monthlyCosts: MonthlyCost[] }> = ({
  monthlyCosts,
}) => {
  const { width } = useWindowDimensions();
  const chartWidth = Math.max(160, width - 80);
  const barAreaHeight = 94;
  const maxCost = monthlyCosts.reduce(
    (max, m) => (m.cost > max ? m.cost : max),
    0,
  );
  const chartMaxY = maxCost > 0 ? maxCost * 1.25 : 100;
  const slot = chartWidth / monthlyCosts.length;
  const barWidth = 18;

  return (
    <View style={{ height: 120, width: '100%' }}>
      <Svg width={chartWidth} height={120}>
        <Defs>
          <SvgLinearGradient id="barPrimary" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={Gradients.primary.colors[0]} />
            <Stop offset="100%" stopColor={Gradients.primary.colors[1]} />
          </SvgLinearGradient>
          <SvgLinearGradient id="barMuted" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#323238" />
            <Stop offset="100%" stopColor="#1C1C20" />
          </SvgLinearGradient>
        </Defs>
        {monthlyCosts.map((item, idx) => {
          const isLast = idx === monthlyCosts.length - 1;
          const h = Math.max(0, (item.cost / chartMaxY) * barAreaHeight);
          const x = slot * (idx + 0.5) - barWidth / 2;
          const y = barAreaHeight - h;
          const r = Math.min(6, h);
          const d =
            h <= 0
              ? ''
              : `M ${x} ${barAreaHeight} L ${x} ${y + r} Q ${x} ${y} ${x + r} ${y} L ${x + barWidth - r} ${y} Q ${x + barWidth} ${y} ${x + barWidth} ${y + r} L ${x + barWidth} ${barAreaHeight} Z`;
          return d ? (
            <Path
              key={`bar-${idx}`}
              d={d}
              fill={isLast ? 'url(#barPrimary)' : 'url(#barMuted)'}
            />
          ) : null;
        })}
      </Svg>
      <View style={{ flexDirection: 'row', marginTop: 8 }}>
        {monthlyCosts.map((item, idx) => (
          <View key={`label-${idx}`} style={{ width: slot, alignItems: 'center' }}>
            <AppText
              style={{
                color: AppTheme.textMuted,
                fontSize: 11,
                fontWeight: '600',
              }}
            >
              {item.month}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
};

const SpendingAnalyticsCard: React.FC<{
  totalCost: number;
  monthlyCosts: MonthlyCost[];
  categoryCosts: CategoryCost[];
}> = ({ totalCost, monthlyCosts, categoryCosts }) => (
  <GlassCard padding={20}>
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <View style={{ alignItems: 'flex-start' }}>
        <AppText
          style={{
            color: AppTheme.textMuted,
            fontSize: 11,
            fontWeight: '700',
            letterSpacing: 1.2,
          }}
        >
          TOTAL MAINTENANCE SPEND
        </AppText>
        <View style={{ height: 4 }} />
        <AppText
          style={{
            color: AppTheme.textPrimary,
            fontSize: 22,
            fontWeight: '800',
            letterSpacing: -0.5,
          }}
        >
          {AppFormatters.currency(totalCost)}
        </AppText>
      </View>
      <View
        style={{
          paddingHorizontal: 10,
          paddingVertical: 4,
          backgroundColor: withAlpha(AppTheme.primary, 0.15),
          borderRadius: 10,
          borderWidth: 1,
          borderColor: withAlpha(AppTheme.primary, 0.3),
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
        <AppIcon name="bar_chart_rounded" size={14} color={AppTheme.primaryLight} />
        <View style={{ width: 4 }} />
        <AppText
          style={{
            color: AppTheme.primaryLight,
            fontSize: 11.5,
            fontWeight: '700',
          }}
        >
          6 Months
        </AppText>
      </View>
    </View>

    <View style={{ height: 24 }} />
    {monthlyCosts.length === 0 ? (
      <View style={{ height: 120, alignItems: 'center', justifyContent: 'center' }}>
        <AppText style={{ color: AppTheme.textMuted, fontSize: 13 }}>
          No expense records yet
        </AppText>
      </View>
    ) : (
      <SpendingBarChart monthlyCosts={monthlyCosts} />
    )}

    {categoryCosts.length > 0 ? (
      <>
        <View style={{ height: 18 }} />
        <View style={{ height: 1, backgroundColor: AppTheme.border }} />
        <View style={{ height: 12 }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {categoryCosts.slice(0, 4).map((cat, index) => (
            <View
              key={`${cat.category}-${index}`}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 5,
                backgroundColor: AppTheme.surface2,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: AppTheme.border,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <AppText
                style={{
                  color: AppTheme.textSecondary,
                  fontSize: 11.5,
                  fontWeight: '500',
                }}
              >
                {cat.category}
              </AppText>
              <View style={{ width: 6 }} />
              <AppText
                style={{ color: '#FFFFFF', fontSize: 11.5, fontWeight: '700' }}
              >
                {AppFormatters.currency(cat.cost)}
              </AppText>
            </View>
          ))}
        </View>
      </>
    ) : null}
  </GlassCard>
);

const RecentMaintenanceTile: React.FC<{ maintenance: Maintenance }> = ({
  maintenance,
}) => {
  const vehicleName = maintenance.vehicle?.displayName ?? 'Vehicle';
  return (
    <AppCard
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
          <AppIcon name="build_rounded" color={AppTheme.primaryLight} size={20} />
        </View>
        <View style={{ width: 14 }} />
        <View style={{ flex: 1, alignItems: 'flex-start' }}>
          <AppText
            style={{
              color: AppTheme.textPrimary,
              fontWeight: '700',
              fontSize: 15,
              letterSpacing: -0.2,
            }}
            numberOfLines={1}
          >
            {vehicleName}
          </AppText>
          <View style={{ height: 3 }} />
          <AppText style={{ color: AppTheme.textSecondary, fontSize: 12.5 }}>
            {`${AppFormatters.date(maintenance.performedAt)} · ${AppFormatters.mileage(maintenance.mileage)}`}
          </AppText>
          {maintenance.garageName != null && maintenance.garageName.length > 0 ? (
            <>
              <View style={{ height: 2 }} />
              <AppText style={{ color: AppTheme.textMuted, fontSize: 11.5 }}>
                {maintenance.garageName}
              </AppText>
            </>
          ) : null}
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <AppText
            style={{
              color: '#FFFFFF',
              fontWeight: '800',
              fontSize: 15,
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
  );
};
