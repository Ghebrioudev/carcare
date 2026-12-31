import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { parseInteger } from '@/core/utils/parse-integer';
import { MaintenanceFormScreen } from '@/features/maintenance/screens/maintenance-form-screen';

export default function VehicleMaintenanceNewRoute() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>();
  const raw = Array.isArray(id) ? id[0] : id;
  if (raw == null || !/^\d+$/.test(raw)) return null;
  return <MaintenanceFormScreen vehicleId={parseInteger(raw)} />;
}
