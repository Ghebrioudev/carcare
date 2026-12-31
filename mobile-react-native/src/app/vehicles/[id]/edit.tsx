import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { parseInteger } from '@/core/utils/parse-integer';
import { VehicleFormScreen } from '@/features/vehicles/screens/vehicle-form-screen';

export default function VehicleEditRoute() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>();
  const raw = Array.isArray(id) ? id[0] : id;
  if (raw == null || !/^\d+$/.test(raw)) return null;
  return <VehicleFormScreen vehicleId={parseInteger(raw)} />;
}
