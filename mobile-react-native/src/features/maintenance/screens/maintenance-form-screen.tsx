import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  ScrollViewInstance,
  View,
} from 'react-native';
import { router } from 'expo-router';

import { AppText } from '@/core/components/app-text';
import { useRepositories } from '@/core/di/app-providers';
import { ApiException } from '@/core/network/api-exception';
import { AppIcon } from '@/core/icons/app-icon';
import { maintenanceDetailHref } from '@/core/navigation/app-routes';
import { AppTheme } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';
import { useSystemInsets } from '@/core/utils/insets';
import { AppFormatters } from '@/core/utils/formatters';
import { parseInteger } from '@/core/utils/parse-integer';
import { AppLoadingOverlay } from '@/core/widgets/app-states';
import { DropdownField, outlinedButtonStyle } from '@/core/widgets/dropdown-field';
import { GlassCard } from '@/core/widgets/glass-card';
import { GlassTextField } from '@/core/widgets/glass-text-field';
import { DatePickerModal } from '@/core/widgets/material-chrome';
import { PrimaryButton } from '@/core/widgets/primary-button';
import { MaintenanceType } from '@/features/maintenance/models/maintenance-type';
import { useMaintenances } from '@/features/maintenance/providers/maintenance-provider';

interface ItemFormState {
  key: number;
  typeId: number | null;
  nextDueDate: Date | null;
  nextDueMileage: string;
  notes: string;
  cost: string;
}

let itemKeyCounter = 0;
function newItem(opts?: Partial<ItemFormState>): ItemFormState {
  itemKeyCounter += 1;
  return {
    key: itemKeyCounter,
    typeId: opts?.typeId ?? null,
    nextDueDate: opts?.nextDueDate ?? null,
    nextDueMileage: opts?.nextDueMileage ?? '',
    notes: opts?.notes ?? '',
    cost: opts?.cost ?? '',
  };
}

export function getOperationIcon(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes('oil') || lower.includes('huile') || lower.includes('vidange'))
    return 'water_drop_rounded';
  if (lower.includes('filter') || lower.includes('filtre')) return 'filter_alt_rounded';
  if (lower.includes('brake') || lower.includes('frein')) return 'disc_full_rounded';
  if (lower.includes('tire') || lower.includes('pneu')) return 'album_rounded';
  if (lower.includes('battery') || lower.includes('batterie'))
    return 'battery_charging_full_rounded';
  if (lower.includes('ac') || lower.includes('clim') || lower.includes('air'))
    return 'ac_unit_rounded';
  if (lower.includes('inspection') || lower.includes('contrôle'))
    return 'fact_check_rounded';
  if (lower.includes('insurance') || lower.includes('assurance'))
    return 'verified_user_rounded';
  return 'build_circle_rounded';
}

function isoDate(date: Date): string {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, '0');
  const d = `${date.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** CarCare application module. */
export const MaintenanceFormScreen: React.FC<{
  vehicleId?: number;
  maintenanceId?: number;
}> = ({ vehicleId, maintenanceId }) => {
  const isEditing = maintenanceId != null;
  const { maintenanceTypeRepository, maintenanceRepository } = useRepositories();
  const provider = useMaintenances();
  const insets = useSystemInsets();
  const scrollRef = useRef<ScrollViewInstance | null>(null);

  const [actualVehicleId, setActualVehicleId] = useState<number | null>(
    vehicleId ?? null,
  );
  const [performedAt, setPerformedAt] = useState<Date>(new Date());
  const [types, setTypes] = useState<MaintenanceType[]>([]);
  const [items, setItems] = useState<ItemFormState[]>([newItem()]);
  const [garage, setGarage] = useState('');
  const [notes, setNotes] = useState('');
  const [mileage, setMileage] = useState('');
  const [totalCost, setTotalCost] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({});
  const [datePicker, setDatePicker] = useState<'visit' | number | null>(null);
  const [mountNow] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      await Promise.resolve();
      setIsFetching(true);
      try {
        const allTypes = await maintenanceTypeRepository.fetchAll();
        if (cancelled) return;
        setTypes(allTypes);
        if (isEditing) {
          const maintenance = await maintenanceRepository.fetchById(maintenanceId);
          if (cancelled) return;
          setActualVehicleId(maintenance.vehicleId);
          setPerformedAt(maintenance.performedAt);
          setMileage(`${maintenance.mileage}`);
          setGarage(maintenance.garageName ?? '');
          setNotes(maintenance.notes ?? '');
          setTotalCost(`${maintenance.totalCost}`);
          setItems(
            maintenance.items.length > 0
              ? maintenance.items.map((item) =>
                  newItem({
                    typeId: item.maintenanceTypeId,
                    nextDueDate: item.nextDueDate,
                    nextDueMileage:
                      item.nextDueMileage != null
                        ? `${item.nextDueMileage}`
                        : '',
                    notes: item.notes ?? '',
                    cost: item.cost != null ? `${item.cost}` : '',
                  }),
                )
              : [newItem({ typeId: allTypes.length > 0 ? allTypes[0].id : null })],
          );
        } else {
          setItems([
            newItem({ typeId: allTypes.length > 0 ? allTypes[0].id : null }),
          ]);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof ApiException ? error.message : String(error),
          );
        }
      } finally {
        if (!cancelled) setIsFetching(false);
      }
    };
    load().catch(() => {});
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maintenanceId]);

  const updateItem = (
    key: number,
    patch: Partial<ItemFormState>,
    autoTotal = false,
  ) => {
    setItems((prev) => {
      const next = prev.map((item) =>
        item.key === key ? { ...item, ...patch } : item,
      );
      if (autoTotal) calculateAutoTotal(next);
      return next;
    });
  };

  // Original auto-fills totalCost from item costs only when totalCost is still blank.
  const calculateAutoTotal = (currentItems: ItemFormState[]) => {
    setTotalCost((current) => {
      if (current.trim().length > 0) return current;
      let sum = 0;
      let hasAnyCost = false;
      for (const item of currentItems) {
        const c = Number.parseFloat(item.cost.trim());
        if (!Number.isNaN(c)) {
          sum += c;
          hasAnyCost = true;
        }
      }
      return hasAnyCost ? sum.toFixed(2) : current;
    });
  };

  const submit = async () => {
    const parsedMileage = /^[+-]?\d+$/.test(mileage.trim())
      ? parseInteger(mileage)
      : NaN;
    const parsedTotal = Number.parseFloat(totalCost.trim());
    const errors: Record<string, string | null> = {
      mileage: mileage.trim().length === 0 || Number.isNaN(parsedMileage) ? 'Required' : null,
      totalCost:
        totalCost.trim().length === 0
          ? 'Required'
          : Number.isNaN(parsedTotal)
            ? 'Invalid amount'
            : null,
      type: items.some((item) => item.typeId == null) ? 'Required' : null,
    };
    setFieldErrors(errors);
    if (Object.values(errors).some(Boolean)) return;

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const payload = {
        performed_at: isoDate(performedAt),
        mileage: parsedMileage,
        ...(garage.trim().length > 0 ? { garage_name: garage.trim() } : {}),
        total_cost: parsedTotal,
        ...(notes.trim().length > 0 ? { notes: notes.trim() } : {}),
        items: items.map((item) => ({
          maintenance_type_id: item.typeId,
          ...(item.nextDueDate != null
            ? { next_due_date: isoDate(item.nextDueDate) }
            : {}),
          ...(item.nextDueMileage.trim().length > 0
            ? { next_due_mileage: parseInteger(item.nextDueMileage.trim()) }
            : {}),
          ...(item.notes.trim().length > 0 ? { notes: item.notes.trim() } : {}),
          ...(item.cost.trim().length > 0
            ? { cost: Number.parseFloat(item.cost.trim()) }
            : {}),
        })),
      };
      if (isEditing) {
        await provider.update(maintenanceId, payload);
        router.back();
      } else if (actualVehicleId != null) {
        const maintenance = await provider.create(actualVehicleId, payload);
        if (maintenance) router.replace(maintenanceDetailHref(maintenance.id));
      }
    } catch (error) {
      setErrorMessage(
        error instanceof ApiException ? error.message : String(error),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const typeOptions = types.map((t) => ({ value: `${t.id}`, label: t.name }));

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
          {isEditing ? 'Edit Service Record' : 'Log Service Visit'}
        </AppText>
      </View>

      {isFetching ? (
        <AppLoadingOverlay message="Loading service form..." />
      ) : (
        <ScrollView
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: 48 + insets.bottom,
          }}
        >
          <GlassCard padding={20}>
            <AppText
              style={{
                fontSize: 16,
                fontWeight: '700',
                color: AppTheme.textPrimary,
              }}
            >
              Visit Telemetry
            </AppText>
            <View style={{ height: 16 }} />
            <Pressable
              onPress={() => setDatePicker('visit')}
              style={{
                paddingHorizontal: 18,
                paddingVertical: 16,
                backgroundColor: AppTheme.surface1,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: AppTheme.border,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <AppIcon
                name="calendar_today_rounded"
                color={AppTheme.textSecondary}
                size={19}
              />
              <View style={{ width: 14 }} />
              <View style={{ alignItems: 'flex-start' }}>
                <AppText
                  style={{
                    color: AppTheme.textMuted,
                    fontSize: 11,
                    fontWeight: '500',
                  }}
                >
                  Service Date
                </AppText>
                <View style={{ height: 2 }} />
                <AppText
                  style={{
                    color: AppTheme.textPrimary,
                    fontSize: 14.5,
                    fontWeight: '700',
                  }}
                >
                  {AppFormatters.date(performedAt)}
                </AppText>
              </View>
            </Pressable>
            <View style={{ height: 14 }} />
            <GlassTextField
              value={mileage}
              onChangeText={(t) => {
                setMileage(t.replace(/\D/g, ''));
                if (fieldErrors.mileage)
                  setFieldErrors((e) => ({ ...e, mileage: null }));
              }}
              keyboardType="number-pad"
              labelText="Odometer at Visit (km)"
              hintText="e.g. 72000"
              prefixIcon="speed_rounded"
              errorText={fieldErrors.mileage}
            />
            <View style={{ height: 14 }} />
            <GlassTextField
              value={garage}
              onChangeText={setGarage}
              labelText="Garage / Service Center (Optional)"
              hintText="e.g. Official Dealer, QuickLube"
              prefixIcon="store_rounded"
            />
            <View style={{ height: 14 }} />
            <GlassTextField
              value={totalCost}
              onChangeText={(t) => {
                setTotalCost(t);
                if (fieldErrors.totalCost)
                  setFieldErrors((e) => ({ ...e, totalCost: null }));
              }}
              keyboardType="decimal-pad"
              labelText="Total Cost (€)"
              hintText="0.00"
              prefixIcon="euro_rounded"
              errorText={fieldErrors.totalCost}
            />
            <View style={{ height: 14 }} />
            <GlassTextField
              value={notes}
              onChangeText={setNotes}
              maxLines={2}
              labelText="General Service Notes (Optional)"
              hintText="Summary of diagnostics and inspections..."
              prefixIcon="notes_rounded"
            />
          </GlassCard>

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
              Operations &amp; Parts
            </AppText>
            <Pressable
              disabled={types.length === 0}
              onPress={() => {
                setItems((prev) => [
                  ...prev,
                  newItem({ typeId: types.length > 0 ? types[0].id : null }),
                ]);
                setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 30);
              }}
              hitSlop={8}
              style={{ padding: 8, flexDirection: 'row', alignItems: 'center', opacity: types.length === 0 ? 0.4 : 1 }}
            >
              <AppIcon name="add_rounded" size={18} color={AppTheme.primaryLight} />
              <AppText
                style={{ color: AppTheme.primaryLight, fontSize: 14, fontWeight: '600' }}
              >
                Add Operation
              </AppText>
            </Pressable>
          </View>
          <View style={{ height: 12 }} />

          {items.map((item, index) => {
            const selectedType = types.find((t) => t.id === item.typeId);
            const icon = getOperationIcon(selectedType?.name ?? '');
            return (
              <View key={item.key} style={{ marginBottom: 12 }}>
                <GlassCard padding={18}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        backgroundColor: withAlpha(AppTheme.primary, 0.15),
                        borderRadius: 10,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <AppIcon name={icon} color={AppTheme.primaryLight} size={18} />
                    </View>
                    <View style={{ width: 10 }} />
                    <AppText
                      style={{
                        fontSize: 15,
                        fontWeight: '700',
                        color: AppTheme.textPrimary,
                        flex: 1,
                      }}
                    >
                      {`Operation #${index + 1}`}
                    </AppText>
                    {items.length > 1 ? (
                      <Pressable
                        onPress={() => setItems((prev) => prev.filter((x) => x.key !== item.key))}
                        hitSlop={8}
                        style={{ padding: 6 }}
                        accessibilityLabel="Remove operation"
                      >
                        <AppIcon name="close_rounded" color={AppTheme.danger} size={20} />
                      </Pressable>
                    ) : null}
                  </View>
                  <View style={{ height: 14 }} />
                  <DropdownField
                    value={item.typeId != null ? `${item.typeId}` : ''}
                    options={typeOptions}
                    onSelect={(v) => {
                      updateItem(item.key, { typeId: parseInteger(v) }, true);
                    }}
                    labelText="Service Category"
                    prefixIcon="category_rounded"
                    errorText={
                      fieldErrors.type != null && item.typeId == null
                        ? fieldErrors.type
                        : undefined
                    }
                  />
                  <View style={{ height: 12 }} />
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <View style={{ flex: 1 }}>
                      <GlassTextField
                        value={item.cost}
                        onChangeText={(t) => {
                          updateItem(item.key, { cost: t }, true);
                        }}
                        keyboardType="decimal-pad"
                        labelText="Cost (€)"
                        hintText="0.00"
                        prefixIcon="euro_rounded"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <GlassTextField
                        value={item.notes}
                        onChangeText={(t) => updateItem(item.key, { notes: t })}
                        labelText="Part / Brand"
                        hintText="e.g. Castrol 5W30"
                      />
                    </View>
                  </View>
                  <View style={{ height: 12 }} />
                  <View
                    style={{
                      padding: 12,
                      backgroundColor: AppTheme.surface1,
                      borderRadius: 14,
                      borderWidth: 1,
                      borderColor: AppTheme.border,
                    }}
                  >
                    <AppText
                      style={{
                        color: AppTheme.textMuted,
                        fontSize: 11,
                        fontWeight: '600',
                        letterSpacing: 0.8,
                      }}
                    >
                      Next Due Reminder
                    </AppText>
                    <View style={{ height: 8 }} />
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <Pressable
                        onPress={() => setDatePicker(item.key)}
                        style={[
                          outlinedButtonStyle(AppTheme.border),
                          {
                            flex: 1,
                            paddingHorizontal: 12,
                            paddingVertical: 12,
                            backgroundColor: AppTheme.surface2,
                            flexDirection: 'row',
                            alignItems: 'center',
                          },
                        ]}
                      >
                        <AppIcon
                          name="calendar_today_rounded"
                          size={15}
                          color={AppTheme.warning}
                        />
                        <View style={{ width: 8 }} />
                        <AppText
                          numberOfLines={1}
                          style={{
                            color:
                              item.nextDueDate == null
                                ? AppTheme.textMuted
                                : AppTheme.textPrimary,
                            fontSize: 12.5,
                            fontWeight: '600',
                          }}
                        >
                          {item.nextDueDate == null
                            ? 'Due Date'
                            : AppFormatters.shortDate(item.nextDueDate)}
                        </AppText>
                      </Pressable>
                      <View style={{ flex: 1 }}>
                        <GlassTextField
                          value={item.nextDueMileage}
                          onChangeText={(t) =>
                            updateItem(item.key, {
                              nextDueMileage: t.replace(/\D/g, ''),
                            })
                          }
                          keyboardType="number-pad"
                          labelText="Due Mileage"
                          hintText="85000"
                          prefixIcon="speed_rounded"
                        />
                      </View>
                    </View>
                  </View>
                </GlassCard>
              </View>
            );
          })}

          {errorMessage != null ? (
            <>
              <View style={{ height: 8 }} />
              <View
                style={{
                  padding: 14,
                  backgroundColor: AppTheme.dangerGlow,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: withAlpha(AppTheme.danger, 0.3),
                }}
              >
                <AppText
                  style={{
                    color: AppTheme.danger,
                    fontWeight: '500',
                    fontSize: 13,
                  }}
                >
                  {errorMessage}
                </AppText>
              </View>
            </>
          ) : null}

          <View style={{ height: 24 }} />
          <PrimaryButton
            onPressed={isLoading ? null : submit}
            isLoading={isLoading}
            label={isEditing ? 'Save Changes' : 'Record Service Visit'}
            icon="check_rounded"
          />
        </ScrollView>
      )}

      <DatePickerModal
        visible={datePicker === 'visit'}
        initialDate={performedAt}
        firstDate={new Date(2000, 0, 1)}
        lastDate={new Date()}
        onCancel={() => setDatePicker(null)}
        onConfirm={(date) => {
          setPerformedAt(date);
          setDatePicker(null);
        }}
      />
      <DatePickerModal
        visible={typeof datePicker === 'number'}
        initialDate={
          items.find((i) => i.key === datePicker)?.nextDueDate ??
          new Date(mountNow + 90 * 86400000)
        }
        firstDate={new Date(mountNow + 86400000)}
        lastDate={new Date(mountNow + 3650 * 86400000)}
        onCancel={() => setDatePicker(null)}
        onConfirm={(date) => {
          if (typeof datePicker === 'number') {
            updateItem(datePicker, { nextDueDate: date }, true);
          }
          setDatePicker(null);
        }}
      />
    </View>
  );
};
