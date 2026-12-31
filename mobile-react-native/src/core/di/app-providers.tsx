import React, { createContext, useContext, useMemo } from 'react';

import { TokenStorage } from '@/core/storage/token-storage';
import { ApiClient } from '@/core/network/api-client';
import { AuthRepository } from '@/features/auth/data/auth-repository';
import { AuthProvider } from '@/features/auth/providers/auth-provider';
import { VehicleRepository } from '@/features/vehicles/data/vehicle-repository';
import { VehicleProvider } from '@/features/vehicles/providers/vehicle-provider';
import { MaintenanceRepository } from '@/features/maintenance/data/maintenance-repository';
import { MaintenanceTypeRepository } from '@/features/maintenance/data/maintenance-type-repository';
import { MaintenanceProvider } from '@/features/maintenance/providers/maintenance-provider';
import { ReminderRepository } from '@/features/reminders/data/reminder-repository';
import { RemindersProvider } from '@/features/reminders/providers/reminders-provider';
import { DashboardRepository } from '@/features/dashboard/data/dashboard-repository';
import { DashboardProvider } from '@/features/dashboard/providers/dashboard-provider';
import { ChatRepository } from '@/features/chat/data/chat-repository';
import { ChatProvider } from '@/features/chat/providers/chat-provider';

/**
 * App-scoped repository graph and provider tree. Repositories and ApiClient
 * are singletons shared by every route.
 */
export interface AppDependencies {
  tokenStorage: TokenStorage;
  apiClient: ApiClient;
  authRepository: AuthRepository;
  vehicleRepository: VehicleRepository;
  maintenanceRepository: MaintenanceRepository;
  maintenanceTypeRepository: MaintenanceTypeRepository;
  reminderRepository: ReminderRepository;
  dashboardRepository: DashboardRepository;
  chatRepository: ChatRepository;
}

const DependenciesContext = createContext<AppDependencies | null>(null);

export function useRepositories(): AppDependencies {
  const ctx = useContext(DependenciesContext);
  if (!ctx) throw new Error('useRepositories must be used within AppProviders');
  return ctx;
}

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const deps = useMemo<AppDependencies>(() => {
    const tokenStorage = new TokenStorage();
    const apiClient = new ApiClient(tokenStorage);
    const authRepository = new AuthRepository(apiClient, tokenStorage);
    const vehicleRepository = new VehicleRepository(apiClient);
    const maintenanceRepository = new MaintenanceRepository(apiClient);
    const maintenanceTypeRepository = new MaintenanceTypeRepository(apiClient);
    const reminderRepository = new ReminderRepository(apiClient);
    const dashboardRepository = new DashboardRepository(apiClient);
    const chatRepository = new ChatRepository(apiClient);
    return {
      tokenStorage,
      apiClient,
      authRepository,
      vehicleRepository,
      maintenanceRepository,
      maintenanceTypeRepository,
      reminderRepository,
      dashboardRepository,
      chatRepository,
    };
  }, []);

  return (
    <DependenciesContext.Provider value={deps}>
      <AuthProvider repo={deps.authRepository}>
        <VehicleProvider repo={deps.vehicleRepository}>
          <MaintenanceProvider repo={deps.maintenanceRepository}>
            <DashboardProvider repo={deps.dashboardRepository}>
              <RemindersProvider repo={deps.reminderRepository}>
                <ChatProvider repo={deps.chatRepository}>
                  {children}
                </ChatProvider>
              </RemindersProvider>
            </DashboardProvider>
          </MaintenanceProvider>
        </VehicleProvider>
      </AuthProvider>
    </DependenciesContext.Provider>
  );
};
