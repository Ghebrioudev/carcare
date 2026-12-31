import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { parseInteger } from '@/core/utils/parse-integer';
import { VehicleDetailScreen } from '@/features/vehicles/screens/vehicle-detail-screen';

export default function VehicleDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>();
  const raw = Array.isArray(id) ? id[0] : id;
  if (raw == null || !/^\d+$/.test(raw)) return null;
  return <VehicleDetailScreen vehicleId={parseInteger(raw)} />;
}
