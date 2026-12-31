import React, { useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { router } from 'expo-router';

import { AppText } from '@/core/components/app-text';
import { AppIcon } from '@/core/icons/app-icon';
import { maintenanceDetailHref } from '@/core/navigation/app-routes';
import { AppTheme } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';
import { useSystemInsets } from '@/core/utils/insets';
import { AppFormatters } from '@/core/utils/formatters';
import { AppCard } from '@/core/widgets/app-card';
import { AppEmptyView, AppErrorView, AppLoadingOverlay } from '@/core/widgets/app-states';
import { ScreenHeader } from '@/core/widgets/main-shell';
import { StatusBadge } from '@/core/widgets/status-badge';
import { getOperationIcon } from '@/features/maintenance/screens/maintenance-form-screen';
import { ReminderEntry } from '@/features/reminders/models/reminder-entry';
import { useReminders } from '@/features/reminders/providers/reminders-provider';

type ReminderTab = 'all' | 'overdue' | 'dueSoon' | 'upcoming';

/** CarCare application module. */
export const RemindersScreen: React.FC = () => {
  const provider = useReminders();
  const insets = useSystemInsets();
  const [currentTab, setCurrentTab] = useState<ReminderTab>('all');

  // Original loads in a post-frame callback on mount only (plus pull-to-refresh).
  useEffect(() => {
    provider.loadReminders().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const overdueList = provider.reminders.filter(
    (r) => r.isOverdueByDate || r.isOverdueByMileage,
  );
  const dueSoonList = provider.reminders.filter(
    (r) =>
      !r.isOverdueByDate &&
      !r.isOverdueByMileage &&
      (r.isDueSoonByDate || r.isDueSoonByMileage),
  );
  const upcomingList = provider.reminders.filter(
    (r) =>
      !r.isOverdueByDate &&
      !r.isOverdueByMileage &&
      !r.isDueSoonByDate &&
      !r.isDueSoonByMileage,
  );

  const displayedList =
    currentTab === 'all'
      ? provider.reminders
      : currentTab === 'overdue'
        ? overdueList
        : currentTab === 'dueSoon'
          ? dueSoonList
          : upcomingList;

  return (
    <View style={{ flex: 1, backgroundColor: AppTheme.canvas }}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={provider.isLoading}
            colors={[AppTheme.primaryLight]}
            tintColor={AppTheme.primaryLight}
            progressBackgroundColor={AppTheme.surface2}
            onRefresh={() => provider.loadReminders().catch(() => {})}
          />
        }
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={{ height: insets.top }} />
        <ScreenHeader
          title="Reminders"
          subtitle="Scheduled services based on odometer and due dates."
        />

        {provider.reminders.length > 0 ? (
          <View style={{ paddingHorizontal: 20, paddingBottom: 14 }}>
            {overdueList.length > 0 ? (
              <View
                style={{
                  padding: 16,
                  backgroundColor: AppTheme.dangerGlow,
                  borderRadius: 18,
                  borderWidth: 1,
                  borderColor: withAlpha(AppTheme.danger, 0.35),
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <AppIcon
                  name="warning_amber_rounded"
                  color={AppTheme.danger}
                  size={24}
                />
                <View style={{ width: 12 }} />
                <View style={{ flex: 1, alignItems: 'flex-start' }}>
                  <AppText
                    style={{
                      color: '#FFFFFF',
                      fontWeight: '800',
                      fontSize: 14.5,
                    }}
                  >
                    {`${overdueList.length} Action(s) Overdue`}
                  </AppText>
                  <View style={{ height: 2 }} />
                  <AppText
                    style={{ color: AppTheme.textSecondary, fontSize: 12 }}
                  >
                    Maintenance interval exceeded. Immediate service recommended.
                  </AppText>
                </View>
              </View>
            ) : (
              <View
                style={{
                  padding: 16,
                  backgroundColor: AppTheme.successGlow,
                  borderRadius: 18,
                  borderWidth: 1,
                  borderColor: withAlpha(AppTheme.primary, 0.35),
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <AppIcon
                  name="verified_rounded"
                  color={AppTheme.primaryLight}
                  size={24}
                />
                <View style={{ width: 12 }} />
                <View style={{ flex: 1, alignItems: 'flex-start' }}>
                  <AppText
                    style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 14.5 }}
                  >
                    All Systems Nominal
                  </AppText>
                  <View style={{ height: 2 }} />
                  <AppText
                    style={{ color: AppTheme.textSecondary, fontSize: 12 }}
                  >
                    No overdue service intervals detected.
                  </AppText>
                </View>
              </View>
            )}
          </View>
        ) : null}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16, gap: 8 }}
        >
          <TabPill
            label="All"
            count={provider.reminders.length}
            color={AppTheme.primaryLight}
            selected={currentTab === 'all'}
            onPress={() => setCurrentTab('all')}
          />
          <TabPill
            label="Overdue"
            count={overdueList.length}
            color={AppTheme.danger}
            selected={currentTab === 'overdue'}
            onPress={() => setCurrentTab('overdue')}
          />
          <TabPill
            label="Due Soon"
            count={dueSoonList.length}
            color={AppTheme.warning}
            selected={currentTab === 'dueSoon'}
            onPress={() => setCurrentTab('dueSoon')}
          />
          <TabPill
            label="Upcoming"
            count={upcomingList.length}
            color={AppTheme.secondary}
            selected={currentTab === 'upcoming'}
            onPress={() => setCurrentTab('upcoming')}
          />
        </ScrollView>

        {provider.isLoading && provider.reminders.length === 0 ? (
          <AppLoadingOverlay message="Analyzing vehicle schedules..." />
        ) : provider.errorMessage != null && provider.reminders.length === 0 ? (
          <AppErrorView
            message={provider.errorMessage}
            onRetry={() => provider.loadReminders().catch(() => {})}
          />
        ) : displayedList.length === 0 ? (
          <AppEmptyView
            title="No Reminders Found"
            subtitle={
              currentTab === 'all'
                ? 'When service intervals or due dates are scheduled, they will appear here.'
                : 'No reminders found for the selected filter.'
            }
            icon="notifications_off_outlined"
            action={
              <Pressable
                onPress={() => router.replace('/vehicles')}
                style={{
                  height: 40,
                  backgroundColor: AppTheme.primary,
                  borderRadius: 8,
                  paddingHorizontal: 16,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <AppText style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600' }}>
                  View Vehicles
                </AppText>
              </Pressable>
            }
          />
        ) : (
          <View
            style={{
              paddingHorizontal: 20,
              paddingBottom: 120 + insets.bottom,
              gap: 12,
            }}
          >
            {displayedList.map((reminder) => (
              <ReminderCard
                key={reminder.itemId}
                reminder={reminder}
                onTap={() =>
                  router.push(maintenanceDetailHref(reminder.maintenanceId))
                }
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const TabPill: React.FC<{
  label: string;
  count: number;
  color: string;
  selected: boolean;
  onPress: () => void;
}> = ({ label, count, color, selected, onPress }) => (
  <Pressable
    onPress={onPress}
    style={{
      paddingHorizontal: 14,
      paddingVertical: 8,
      backgroundColor: selected ? withAlpha(color, 0.18) : AppTheme.surface1,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: selected ? color : AppTheme.border,
      flexDirection: 'row',
      alignItems: 'center',
    }}
  >
    <AppText
      style={{
        color: selected ? '#FFFFFF' : AppTheme.textSecondary,
        fontWeight: selected ? '700' : '500',
        fontSize: 13,
      }}
    >
      {label}
    </AppText>
    <View style={{ width: 6 }} />
    <View
      style={{
        paddingHorizontal: 6,
        paddingVertical: 2,
        backgroundColor: selected ? color : AppTheme.surface2,
        borderRadius: 8,
      }}
    >
      <AppText
        style={{
          color: selected ? '#FFFFFF' : AppTheme.textMuted,
          fontSize: 11,
          fontWeight: '800',
        }}
      >
        {`${count}`}
      </AppText>
    </View>
  </Pressable>
);

const SchedulePill: React.FC<{
  icon: string;
  label: string;
  color: string;
}> = ({ icon, label, color }) => (
  <View
    style={{
      paddingHorizontal: 10,
      paddingVertical: 6,
      backgroundColor: AppTheme.surface2,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: AppTheme.border,
      flexDirection: 'row',
      alignItems: 'center',
    }}
  >
    <AppIcon name={icon} size={13} color={color} />
    <View style={{ width: 6 }} />
    <AppText
      style={{ fontSize: 12, fontWeight: '600', color }}
    >
      {label}
    </AppText>
  </View>
);

const ReminderCard: React.FC<{
  reminder: ReminderEntry;
  onTap: () => void;
}> = ({ reminder, onTap }) => {
  const isOverdue = reminder.isOverdueByDate || reminder.isOverdueByMileage;
  const isDueSoon = reminder.isDueSoonByDate || reminder.isDueSoonByMileage;
  const statusColor = isOverdue
    ? AppTheme.danger
    : isDueSoon
      ? AppTheme.warning
      : AppTheme.primaryLight;
  const statusLabel = isOverdue
    ? 'OVERDUE'
    : isDueSoon
      ? 'DUE SOON'
      : 'SCHEDULED';
  const icon = getOperationIcon(reminder.maintenanceTypeName);

  return (
    <AppCard
      onTap={onTap}
      padding={18}
      borderColor={isOverdue ? withAlpha(AppTheme.danger, 0.3) : undefined}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View
          style={{
            width: 44,
            height: 44,
            backgroundColor: withAlpha(statusColor, 0.14),
            borderRadius: 14,
            borderWidth: 1,
            borderColor: withAlpha(statusColor, 0.3),
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AppIcon name={icon} color={statusColor} size={20} />
        </View>
        <View style={{ width: 14 }} />
        <View style={{ flex: 1, alignItems: 'flex-start' }}>
          <AppText
            style={{
              fontSize: 16,
              fontWeight: '800',
              color: AppTheme.textPrimary,
              letterSpacing: -0.2,
            }}
            numberOfLines={1}
          >
            {reminder.maintenanceTypeName}
          </AppText>
          <View style={{ height: 3 }} />
          <AppText
            style={{ color: AppTheme.textSecondary, fontSize: 12.5 }}
          >
            {`${reminder.vehicleName} · ${reminder.licensePlate}`}
          </AppText>
        </View>
        <StatusBadge label={statusLabel} color={statusColor} showDot />
      </View>

      <View style={{ height: 14 }} />
      <View style={{ height: 1, backgroundColor: AppTheme.border }} />
      <View style={{ height: 12 }} />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {reminder.nextDueDate != null ? (
          <SchedulePill
            icon="calendar_today_rounded"
            label={AppFormatters.date(reminder.nextDueDate)}
            color={reminder.isOverdueByDate ? AppTheme.danger : AppTheme.textSecondary}
          />
        ) : null}
        {reminder.nextDueMileage != null ? (
          <SchedulePill
            icon="speed_rounded"
            label={`Due at ${AppFormatters.mileage(reminder.nextDueMileage)}`}
            color={
              reminder.isOverdueByMileage ? AppTheme.danger : AppTheme.textSecondary
            }
          />
        ) : null}
        {reminder.mileageRemaining != null ? (
          <SchedulePill
            icon="route_rounded"
            label={
              reminder.mileageRemaining >= 0
                ? `${AppFormatters.mileage(reminder.mileageRemaining)} remaining`
                : `Overdue by ${AppFormatters.mileage(Math.abs(reminder.mileageRemaining))}`
            }
            color={
              reminder.mileageRemaining >= 0
                ? AppTheme.primaryLight
                : AppTheme.danger
            }
          />
        ) : null}
      </View>
    </AppCard>
  );
};
