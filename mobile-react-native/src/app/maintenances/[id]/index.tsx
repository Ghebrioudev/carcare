import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { parseInteger } from '@/core/utils/parse-integer';
import { MaintenanceDetailScreen } from '@/features/maintenance/screens/maintenance-detail-screen';

export default function MaintenanceDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>();
  const raw = Array.isArray(id) ? id[0] : id;
  if (raw == null || !/^\d+$/.test(raw)) return null;
  return <MaintenanceDetailScreen maintenanceId={parseInteger(raw)} />;
}
