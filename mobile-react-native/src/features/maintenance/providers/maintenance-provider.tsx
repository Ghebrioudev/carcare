import React, { createContext, useCallback, useContext, useMemo } from 'react';

import { ApiException } from '@/core/network/api-exception';
import { useMutableState } from '@/core/state/use-mutable-state';
import { MaintenanceRepository } from '../data/maintenance-repository';
import { Maintenance } from '../models/maintenance';

interface MaintenanceState {
  maintenances: Maintenance[];
  isLoading: boolean;
  errorMessage: string | null;
}

export interface MaintenanceContextValue extends MaintenanceState {
  loadByVehicle: (
    vehicleId: number,
    opts?: { search?: string | null; type?: string | null; sort?: string | null },
  ) => Promise<void>;
  create: (
    vehicleId: number,
    payload: Record<string, unknown>,
  ) => Promise<Maintenance | null>;
  update: (
    id: number,
    payload: Record<string, unknown>,
  ) => Promise<Maintenance | null>;
  delete: (id: number) => Promise<boolean>;
}

const MaintenanceContext = createContext<MaintenanceContextValue | null>(null);

export const MaintenanceProvider: React.FC<{
  repo: MaintenanceRepository;
  children: React.ReactNode;
}> = ({ repo, children }) => {
  const [state, update] = useMutableState<MaintenanceState>({
    maintenances: [],
    isLoading: false,
    errorMessage: null,
  });

  const loadByVehicle = useCallback(
    async (
      vehicleId: number,
      opts?: { search?: string | null; type?: string | null; sort?: string | null },
    ) => {
      update({ isLoading: true, errorMessage: null });
      try {
        const maintenances = await repo.fetchByVehicle(vehicleId, {
          search: opts?.search ?? null,
          type: opts?.type ?? null,
          sort: opts?.sort ?? null,
        });
        update({ maintenances });
      } catch (error) {
        if (!(error instanceof ApiException)) throw error;
        update({ errorMessage: error.message });
      } finally {
        update({ isLoading: false });
      }
    },
    [repo, update],
  );

  const create = useCallback(
    async (vehicleId: number, payload: Record<string, unknown>) => {
      try {
        const maintenance = await repo.create(vehicleId, payload);
        update((prev) => ({ maintenances: [maintenance, ...prev.maintenances] }));
        return maintenance;
      } catch (error) {
        if (!(error instanceof ApiException)) throw error;
        update({ errorMessage: error.message });
        throw error;
      }
    },
    [repo, update],
  );

  const updateMaintenance = useCallback(
    async (id: number, payload: Record<string, unknown>) => {
      try {
        const maintenance = await repo.update(id, payload);
        update((prev) => ({
          maintenances: prev.maintenances.map((item) =>
            item.id === id ? maintenance : item,
          ),
        }));
        return maintenance;
      } catch (error) {
        if (!(error instanceof ApiException)) throw error;
        update({ errorMessage: error.message });
        throw error;
      }
    },
    [repo, update],
  );

  const deleteMaintenance = useCallback(
    async (id: number) => {
      try {
        await repo.delete(id);
        update((prev) => ({
          maintenances: prev.maintenances.filter((m) => m.id !== id),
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

  const value = useMemo(
    () => ({
      ...state,
      loadByVehicle,
      create,
      update: updateMaintenance,
      delete: deleteMaintenance,
    }),
    [state, loadByVehicle, create, updateMaintenance, deleteMaintenance],
  );

  return (
    <MaintenanceContext.Provider value={value}>
      {children}
    </MaintenanceContext.Provider>
  );
};

export function useMaintenances(): MaintenanceContextValue {
  const ctx = useContext(MaintenanceContext);
  if (!ctx) throw new Error('useMaintenances must be used within MaintenanceProvider');
  return ctx;
}
