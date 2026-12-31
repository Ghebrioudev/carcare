import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { parseInteger } from '@/core/utils/parse-integer';
import { MaintenanceListScreen } from '@/features/maintenance/screens/maintenance-list-screen';

export default function VehicleMaintenancesRoute() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>();
  const raw = Array.isArray(id) ? id[0] : id;
  if (raw == null || !/^\d+$/.test(raw)) return null;
  return <MaintenanceListScreen vehicleId={parseInteger(raw)} />;
}
