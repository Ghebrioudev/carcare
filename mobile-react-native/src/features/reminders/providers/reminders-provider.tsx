import React, { createContext, useCallback, useContext, useMemo } from 'react';

import { ApiException } from '@/core/network/api-exception';
import { useMutableState } from '@/core/state/use-mutable-state';
import { ReminderRepository } from '../data/reminder-repository';
import { ReminderEntry } from '../models/reminder-entry';

interface RemindersState {
  reminders: ReminderEntry[];
  isLoading: boolean;
  errorMessage: string | null;
}

export interface RemindersContextValue extends RemindersState {
  loadReminders: () => Promise<void>;
}

const RemindersContext = createContext<RemindersContextValue | null>(null);

export const RemindersProvider: React.FC<{
  repo: ReminderRepository;
  children: React.ReactNode;
}> = ({ repo, children }) => {
  const [state, update] = useMutableState<RemindersState>({
    reminders: [],
    isLoading: false,
    errorMessage: null,
  });

  const loadReminders = useCallback(async () => {
    update({ isLoading: true, errorMessage: null });
    try {
      const entries = await repo.fetchAll();
      entries.sort((a, b) => a.urgencyScore - b.urgencyScore);
      update({ reminders: entries });
    } catch (error) {
      if (!(error instanceof ApiException)) throw error;
      update({ errorMessage: error.message });
    } finally {
      update({ isLoading: false });
    }
  }, [repo, update]);

  const value = useMemo(
    () => ({ ...state, loadReminders }),
    [state, loadReminders],
  );

  return (
    <RemindersContext.Provider value={value}>
      {children}
    </RemindersContext.Provider>
  );
};

export function useReminders(): RemindersContextValue {
  const ctx = useContext(RemindersContext);
  if (!ctx) throw new Error('useReminders must be used within RemindersProvider');
  return ctx;
}
