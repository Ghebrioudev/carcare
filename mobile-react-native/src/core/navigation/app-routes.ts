import type { Href } from 'expo-router';

/** Typed dynamic href helpers matching expo-router's generated route types. */
export const vehicleDetailHref = (id: number): Href => ({
  pathname: '/vehicles/[id]',
  params: { id: String(id) },
});

export const vehicleEditHref = (id: number): Href => ({
  pathname: '/vehicles/[id]/edit',
  params: { id: String(id) },
});

export const maintenanceListHref = (vehicleId: number): Href => ({
  pathname: '/vehicles/[id]/maintenances',
  params: { id: String(vehicleId) },
});

export const maintenanceNewHref = (vehicleId: number): Href => ({
  pathname: '/vehicles/[id]/maintenances/new',
  params: { id: String(vehicleId) },
});

export const maintenanceDetailHref = (id: number): Href => ({
  pathname: '/maintenances/[id]',
  params: { id: String(id) },
});

export const maintenanceEditHref = (id: number): Href => ({
  pathname: '/maintenances/[id]/edit',
  params: { id: String(id) },
});
