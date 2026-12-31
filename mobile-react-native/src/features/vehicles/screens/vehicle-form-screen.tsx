import React, { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';

import { AppText } from '@/core/components/app-text';
import { PhotoImage } from '@/core/components/photo-image';
import { fuelTypeOptions } from '@/core/constants/fuel-types';
import { useRepositories } from '@/core/di/app-providers';
import { ApiException } from '@/core/network/api-exception';
import { photoFileFromAsset, PhotoFile } from '@/core/network/photo-file';
import { AppIcon } from '@/core/icons/app-icon';
import { vehicleDetailHref } from '@/core/navigation/app-routes';
import { AppTheme } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';
import { useSystemInsets } from '@/core/utils/insets';
import { parseInteger } from '@/core/utils/parse-integer';
import { AppLoadingOverlay } from '@/core/widgets/app-states';
import { GlassCard } from '@/core/widgets/glass-card';
import { GlassTextField } from '@/core/widgets/glass-text-field';
import { DropdownField, outlinedButtonStyle } from '@/core/widgets/dropdown-field';
import { PrimaryButton } from '@/core/widgets/primary-button';
import { useSnackBar } from '@/core/widgets/snackbar-host';
import { useVehicles } from '@/features/vehicles/providers/vehicle-provider';

/** CarCare application module. */
export const VehicleFormScreen: React.FC<{ vehicleId?: number }> = ({
  vehicleId,
}) => {
  const isEditing = vehicleId != null;
  const { vehicleRepository } = useRepositories();
  const provider = useVehicles();
  const { showSnackBar } = useSnackBar();
  const insets = useSystemInsets();

  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [plate, setPlate] = useState('');
  const [mileage, setMileage] = useState('');
  const [fuelType, setFuelType] = useState(fuelTypeOptions[0].value);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<PhotoFile | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [existingUpdatedAt, setExistingUpdatedAt] = useState<Date | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({});

  useEffect(() => {
    if (!isEditing) return;
    let cancelled = false;
    void (async () => {
      await Promise.resolve();
      setIsFetching(true);
      try {
        const vehicle = await vehicleRepository.fetchById(vehicleId);
        if (cancelled) return;
        setBrand(vehicle.brand);
        setModel(vehicle.model);
        setYear(`${vehicle.year}`);
        setPlate(vehicle.licensePlate);
        setMileage(`${vehicle.currentMileage}`);
        setFuelType(vehicle.fuelType);
        setExistingImageUrl(vehicle.photoUrl);
        setExistingUpdatedAt(vehicle.updatedAt);
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof ApiException ? error.message : String(error),
          );
        }
      } finally {
        if (!cancelled) setIsFetching(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isEditing, vehicleId, vehicleRepository]);

  const pickImage = async (source: 'gallery' | 'camera') => {
    try {
      const result =
        source === 'gallery'
          ? await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ['images'],
              quality: 0.85,
            })
          : await ImagePicker.launchCameraAsync({
              mediaTypes: ['images'],
              quality: 0.85,
            });
      if (!result.canceled && result.assets[0]) {
        setSelectedImage(photoFileFromAsset(result.assets[0]));
        setRemoveImage(false);
      }
    } catch (error) {
      showSnackBar(`Failed to select image: ${error}`);
    }
  };

  const clearImage = () => {
    setSelectedImage(null);
    setRemoveImage(true);
  };

  const submit = async () => {
    const maxYear = new Date().getFullYear() + 1;
    const parsedYear = /^[+-]?\d+$/.test(year.trim()) ? parseInteger(year) : NaN;
    const parsedMileage = /^[+-]?\d+$/.test(mileage.trim())
      ? parseInteger(mileage)
      : NaN;

    const errors: Record<string, string | null> = {
      brand: brand.trim().length === 0 ? 'Required' : null,
      model: model.trim().length === 0 ? 'Required' : null,
      year:
        year.trim().length === 0
          ? 'Required'
          : Number.isNaN(parsedYear)
            ? 'Invalid'
            : parsedYear < 1900 || parsedYear > maxYear
              ? `1900 - ${maxYear}`
              : null,
      plate: plate.trim().length === 0 ? 'Required' : null,
      mileage:
        mileage.trim().length === 0
          ? 'Required'
          : Number.isNaN(parsedMileage)
            ? 'Invalid odometer'
            : null,
    };
    setFieldErrors(errors);
    if (Object.values(errors).some(Boolean)) return;

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const payload = {
        brand: brand.trim(),
        model: model.trim(),
        year: parsedYear,
        license_plate: plate.trim().toUpperCase(),
        current_mileage: parsedMileage,
        fuel_type: fuelType,
      };
      if (isEditing) {
        await provider.updateVehicle(
          vehicleId,
          payload,
          selectedImage,
          removeImage,
        );
        router.back();
      } else {
        const vehicle = await provider.createVehicle(payload, selectedImage);
        if (vehicle) router.replace(vehicleDetailHref(vehicle.id));
      }
    } catch (error) {
      setErrorMessage(error instanceof ApiException ? error.message : String(error));
    } finally {
      setIsLoading(false);
    }
  };

  const hasImage =
    selectedImage != null || (existingImageUrl != null && !removeImage);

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
          {isEditing ? 'Edit Vehicle' : 'New Vehicle'}
        </AppText>
      </View>

      {isFetching ? (
        <AppLoadingOverlay message="Loading vehicle..." />
      ) : (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingLeft: 20,
            paddingRight: 20,
            paddingTop: 12,
            paddingBottom: 48 + insets.bottom,
          }}
        >
          <View
            style={{
              height: 180,
              backgroundColor: '#101014',
              borderRadius: 22,
              borderWidth: 1,
              borderColor: AppTheme.borderHighlighted,
              overflow: 'hidden',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {hasImage ? (
              <>
                {selectedImage != null ? (
                  <Image
                    source={{ uri: selectedImage.uri }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="cover"
                  />
                ) : existingImageUrl != null ? (
                  <PhotoImage
                    uri={existingImageUrl}
                    cacheKey={`${existingImageUrl}-${existingUpdatedAt?.getTime() ?? ''}`}
                    style={{ width: '100%', height: '100%' }}
                    emptyIconSize={44}
                    emptyIconColor={AppTheme.textSecondary}
                  />
                ) : null}
                <Pressable
                  onPress={clearImage}
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: 'rgba(0,0,0,0.87)',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  accessibilityLabel="Remove photo"
                >
                  <AppIcon name="close_rounded" color="#FFFFFF" size={18} />
                </Pressable>
              </>
            ) : (
              <View style={{ alignItems: 'center' }}>
                <View
                  style={{
                    width: 54,
                    height: 54,
                    backgroundColor: AppTheme.surface2,
                    borderRadius: 27,
                    borderWidth: 1,
                    borderColor: AppTheme.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <AppIcon
                    name="add_a_photo_outlined"
                    size={26}
                    color={AppTheme.primaryLight}
                  />
                </View>
                <View style={{ height: 12 }} />
                <AppText
                  style={{
                    color: AppTheme.textPrimary,
                    fontWeight: '700',
                    fontSize: 14,
                  }}
                >
                  Upload Vehicle Photo
                </AppText>
                <View style={{ height: 4 }} />
                <AppText
                  style={{ color: AppTheme.textMuted, fontSize: 12 }}
                >
                  JPG or PNG from camera or gallery
                </AppText>
              </View>
            )}
          </View>
          <View style={{ height: 12 }} />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Pressable
              onPress={() => pickImage('gallery')}
              style={[outlinedButtonStyle(), { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }]}
            >
              <AppIcon name="photo_library_outlined" size={18} color={AppTheme.primaryLight} />
              <AppText
                style={{ color: AppTheme.primaryLight, fontSize: 14, fontWeight: '600' }}
              >
                Gallery
              </AppText>
            </Pressable>
            <Pressable
              onPress={() => pickImage('camera')}
              style={[outlinedButtonStyle(), { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }]}
            >
              <AppIcon name="camera_alt_outlined" size={18} color={AppTheme.primaryLight} />
              <AppText
                style={{ color: AppTheme.primaryLight, fontSize: 14, fontWeight: '600' }}
              >
                Camera
              </AppText>
            </Pressable>
          </View>

          <View style={{ height: 20 }} />
          <GlassCard padding={20}>
            <AppText
              style={{
                fontSize: 16,
                fontWeight: '700',
                color: AppTheme.textPrimary,
              }}
            >
              Vehicle Identity
            </AppText>
            <View style={{ height: 16 }} />
            <GlassTextField
              value={brand}
              onChangeText={(t) => {
                setBrand(t);
                if (fieldErrors.brand) setFieldErrors((e) => ({ ...e, brand: null }));
              }}
              labelText="Brand / Make"
              hintText="e.g. Porsche, Audi, BMW"
              textCapitalization="words"
              prefixIcon="business_rounded"
              errorText={fieldErrors.brand}
            />
            <View style={{ height: 14 }} />
            <GlassTextField
              value={model}
              onChangeText={(t) => {
                setModel(t);
                if (fieldErrors.model) setFieldErrors((e) => ({ ...e, model: null }));
              }}
              labelText="Model"
              hintText="e.g. 911 Carrera, RS6, M3"
              textCapitalization="words"
              prefixIcon="directions_car_rounded"
              errorText={fieldErrors.model}
            />
            <View style={{ height: 14 }} />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <GlassTextField
                  value={year}
                  onChangeText={(t) => {
                    setYear(t.replace(/\D/g, ''));
                    if (fieldErrors.year) setFieldErrors((e) => ({ ...e, year: null }));
                  }}
                  keyboardType="number-pad"
                  labelText="Model Year"
                  hintText="2024"
                  prefixIcon="calendar_today_rounded"
                  errorText={fieldErrors.year}
                />
              </View>
              <View style={{ flex: 1 }}>
                <GlassTextField
                  value={plate}
                  onChangeText={(t) => {
                    setPlate(t);
                    if (fieldErrors.plate) setFieldErrors((e) => ({ ...e, plate: null }));
                  }}
                  labelText="License Plate"
                  hintText="AB-123-CD"
                  textCapitalization="characters"
                  prefixIcon="pin_rounded"
                  errorText={fieldErrors.plate}
                />
              </View>
            </View>
          </GlassCard>

          <View style={{ height: 16 }} />
          <GlassCard padding={20}>
            <AppText
              style={{
                fontSize: 16,
                fontWeight: '700',
                color: AppTheme.textPrimary,
              }}
            >
              Engineering &amp; Telemetry
            </AppText>
            <View style={{ height: 16 }} />
            <GlassTextField
              value={mileage}
              onChangeText={(t) => {
                setMileage(t.replace(/\D/g, ''));
                if (fieldErrors.mileage) setFieldErrors((e) => ({ ...e, mileage: null }));
              }}
              keyboardType="number-pad"
              labelText="Current Mileage (km)"
              hintText="75000"
              prefixIcon="speed_rounded"
              errorText={fieldErrors.mileage}
            />
            <View style={{ height: 14 }} />
            <DropdownField
              value={fuelType}
              options={fuelTypeOptions}
              onSelect={(v) => setFuelType(v)}
              labelText="Fuel & Powertrain System"
              prefixIcon="local_gas_station_rounded"
            />
          </GlassCard>

          {errorMessage != null ? (
            <>
              <View style={{ height: 16 }} />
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
            label={isEditing ? 'Save Vehicle Specs' : 'Add to Garage'}
            icon="check_circle_outline_rounded"
          />
        </ScrollView>
      )}
    </View>
  );
};
