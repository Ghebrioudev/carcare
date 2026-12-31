import React, { createContext, useCallback, useContext, useMemo } from 'react';

import { ApiException } from '@/core/network/api-exception';
import { PhotoFile } from '@/core/network/photo-file';
import { useMutableState } from '@/core/state/use-mutable-state';
import { VehicleRepository } from '../data/vehicle-repository';
import { Vehicle } from '../models/vehicle';

interface VehicleState {
  vehicles: Vehicle[];
  isLoading: boolean;
  errorMessage: string | null;
}

export interface VehicleContextValue extends VehicleState {
  loadVehicles: (opts?: {
    search?: string | null;
    sort?: string | null;
  }) => Promise<void>;
  createVehicle: (
    payload: Record<string, unknown>,
    photo?: PhotoFile | null,
  ) => Promise<Vehicle | null>;
  updateVehicle: (
    id: number,
    payload: Record<string, unknown>,
    photo?: PhotoFile | null,
    removePhoto?: boolean | null,
  ) => Promise<Vehicle | null>;
  deleteVehicle: (id: number) => Promise<boolean>;
  clearError: () => void;
}

const VehicleContext = createContext<VehicleContextValue | null>(null);

export const VehicleProvider: React.FC<{
  repo: VehicleRepository;
  children: React.ReactNode;
}> = ({ repo, children }) => {
  const [state, update] = useMutableState<VehicleState>({
    vehicles: [],
    isLoading: false,
    errorMessage: null,
  });

  const loadVehicles = useCallback(
    async (opts?: { search?: string | null; sort?: string | null }) => {
      update({ isLoading: true, errorMessage: null });
      try {
        const vehicles = await repo.fetchAll({
          search: opts?.search ?? null,
          sort: opts?.sort ?? null,
        });
        update({ vehicles });
      } catch (error) {
        if (!(error instanceof ApiException)) throw error;
        update({ errorMessage: error.message });
      } finally {
        update({ isLoading: false });
      }
    },
    [repo, update],
  );

  const createVehicle = useCallback(
    async (payload: Record<string, unknown>, photo?: PhotoFile | null) => {
      try {
        const vehicle = await repo.create(payload, photo);
        update((prev) => ({ vehicles: [vehicle, ...prev.vehicles] }));
        return vehicle;
      } catch (error) {
        if (!(error instanceof ApiException)) throw error;
        update({ errorMessage: error.message });
        throw error;
      }
    },
    [repo, update],
  );

  const updateVehicle = useCallback(
    async (
      id: number,
      payload: Record<string, unknown>,
      photo?: PhotoFile | null,
      removePhoto?: boolean | null,
    ) => {
      try {
        const vehicle = await repo.update(id, payload, photo, removePhoto);
        update((prev) => ({
          vehicles: prev.vehicles.map((item) => (item.id === id ? vehicle : item)),
        }));
        return vehicle;
      } catch (error) {
        if (!(error instanceof ApiException)) throw error;
        update({ errorMessage: error.message });
        throw error;
      }
    },
    [repo, update],
  );

  const deleteVehicle = useCallback(
    async (id: number) => {
      try {
        await repo.delete(id);
        update((prev) => ({
          vehicles: prev.vehicles.filter((vehicle) => vehicle.id !== id),
        }));
        return true;
      } catch (error) {
        if (!(error instanceof ApiException)) throw error;
        update({ errorMessage: error.message });
        return false;
      }
    },
    [repo, update],
  );

  const clearError = useCallback(() => {
    update({ errorMessage: null });
  }, [update]);

  const value = useMemo(
    () => ({
      ...state,
      loadVehicles,
      createVehicle,
      updateVehicle,
      deleteVehicle,
      clearError,
    }),
    [state, loadVehicles, createVehicle, updateVehicle, deleteVehicle, clearError],
  );

  return (
    <VehicleContext.Provider value={value}>{children}</VehicleContext.Provider>
  );
};

export function useVehicles(): VehicleContextValue {
  const ctx = useContext(VehicleContext);
  if (!ctx) throw new Error('useVehicles must be used within VehicleProvider');
  return ctx;
}
