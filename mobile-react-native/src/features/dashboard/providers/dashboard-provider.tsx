import React, { createContext, useCallback, useContext, useMemo } from 'react';

import { ApiException } from '@/core/network/api-exception';
import { useMutableState } from '@/core/state/use-mutable-state';
import { DashboardRepository } from '../data/dashboard-repository';
import { DashboardData } from '../models/dashboard-data';

interface DashboardState {
  data: DashboardData | null;
  isLoading: boolean;
  errorMessage: string | null;
}

export interface DashboardContextValue extends DashboardState {
  loadDashboard: () => Promise<void>;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

export const DashboardProvider: React.FC<{
  repo: DashboardRepository;
  children: React.ReactNode;
}> = ({ repo, children }) => {
  const [state, update] = useMutableState<DashboardState>({
    data: null,
    isLoading: false,
    errorMessage: null,
  });

  const loadDashboard = useCallback(async () => {
    update({ isLoading: true, errorMessage: null });
    try {
      const data = await repo.fetch();
      update({ data });
    } catch (error) {
      if (!(error instanceof ApiException)) throw error;
      update({ errorMessage: error.message });
    } finally {
      update({ isLoading: false });
    }
  }, [repo, update]);

  const value = useMemo(
    () => ({ ...state, loadDashboard }),
    [state, loadDashboard],
  );

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
};

export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider');
  return ctx;
}
