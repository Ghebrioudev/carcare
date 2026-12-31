import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';

import { ApiException } from '@/core/network/api-exception';
import { useMutableState } from '@/core/state/use-mutable-state';
import { AuthRepository } from '../data/auth-repository';
import { User } from '../models/user';

export const AuthStatus = {
  unknown: 'unknown',
  authenticated: 'authenticated',
  unauthenticated: 'unauthenticated',
} as const;
export type AuthStatusValue = (typeof AuthStatus)[keyof typeof AuthStatus];

interface AuthState {
  status: AuthStatusValue;
  user: User | null;
  isLoading: boolean;
  errorMessage: string | null;
}

export interface AuthContextValue extends AuthState {
  initialize: () => Promise<void>;
  login: (opts: { email: string; password: string }) => Promise<boolean>;
  register: (opts: {
    name: string;
    email: string;
    password: string;
    passwordConfirmation: string;
  }) => Promise<boolean>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<boolean>;
  updateProfile: (opts: {
    name?: string | null;
    email?: string | null;
    password?: string | null;
    passwordConfirmation?: string | null;
  }) => Promise<boolean>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useProvideAuth(repo: AuthRepository): AuthContextValue {
  const [state, update, ref] = useMutableState<AuthState>({
    status: AuthStatus.unknown,
    user: null,
    isLoading: false,
    errorMessage: null,
  });
  const initializationRef = useRef<Promise<void> | null>(null);
  const mountInitializedRef = useRef(false);

  const initialize = useCallback((): Promise<void> => {
    if (initializationRef.current) return initializationRef.current;

    initializationRef.current = (async () => {
      update({ isLoading: true, errorMessage: null });
    try {
      const user = await repo.restoreSession();
      update({
        user,
        status: user != null ? AuthStatus.authenticated : AuthStatus.unauthenticated,
        isLoading: false,
      });
      } catch (error) {
        const message =
          error instanceof ApiException
            ? error.message
            : 'Unable to restore your session. Please sign in again.';
        // Session restoration failures are terminal for startup. An unreachable
        // profile endpoint or a missing/invalid token must not leave status unknown.
        update({
          user: null,
          status: AuthStatus.unauthenticated,
          isLoading: false,
          errorMessage: message,
        });
      }
    })();

    return initializationRef.current;
  }, [repo, update]);

  const _authenticate = useCallback(
    async (action: () => Promise<User>): Promise<boolean> => {
      update({ isLoading: true, errorMessage: null });
      try {
        const user = await action();
        update({ user, status: AuthStatus.authenticated });
        return true;
      } catch (error) {
        if (!(error instanceof ApiException)) throw error;
        update({ errorMessage: error.message, status: AuthStatus.unauthenticated });
        return false;
      } finally {
        update({ isLoading: false });
      }
    },
    [update],
  );

  const login = useCallback(
    (opts: { email: string; password: string }) =>
      _authenticate(() => repo.login({ email: opts.email, password: opts.password })),
    [_authenticate, repo],
  );

  const register = useCallback(
    (opts: {
      name: string;
      email: string;
      password: string;
      passwordConfirmation: string;
    }) =>
      _authenticate(() =>
        repo.register({
          name: opts.name,
          email: opts.email,
          password: opts.password,
          passwordConfirmation: opts.passwordConfirmation,
        }),
      ),
    [_authenticate, repo],
  );

  const logout = useCallback(async () => {
    update({ isLoading: true });
    try {
      await repo.logout();
    } finally {
      update({
        user: null,
        status: AuthStatus.unauthenticated,
        isLoading: false,
      });
    }
  }, [repo, update]);

  const deleteAccount = useCallback(async () => {
    update({ isLoading: true, errorMessage: null });
    try {
      await repo.deleteAccount();
      update({ user: null, status: AuthStatus.unauthenticated });
      return true;
    } catch (error) {
      if (!(error instanceof ApiException)) throw error;
      update({ errorMessage: error.message });
      return false;
    } finally {
      update({ isLoading: false });
    }
  }, [repo, update]);

  const updateProfile = useCallback(
    async (opts: {
      name?: string | null;
      email?: string | null;
      password?: string | null;
      passwordConfirmation?: string | null;
    }) => {
      update({ isLoading: true, errorMessage: null });
      try {
        const user = await repo.updateProfile({
          name: opts.name,
          email: opts.email,
          password: opts.password,
          passwordConfirmation: opts.passwordConfirmation,
        });
        update({ user });
        return true;
      } catch (error) {
        if (!(error instanceof ApiException)) throw error;
        update({ errorMessage: error.message });
        return false;
      } finally {
        update({ isLoading: false });
      }
    },
    [repo, update],
  );

  const clearError = useCallback(() => {
    update({ errorMessage: null });
  }, [update]);

  useEffect(() => {
    if (mountInitializedRef.current) return;
    mountInitializedRef.current = true;
    void initialize();
  }, [initialize]);

  void ref;

  return useMemo(
    () => ({
      ...state,
      initialize,
      login,
      register,
      logout,
      deleteAccount,
      updateProfile,
      clearError,
    }),
    [
      state,
      initialize,
      login,
      register,
      logout,
      deleteAccount,
      updateProfile,
      clearError,
    ],
  );
}

export const AuthProvider: React.FC<{
  repo: AuthRepository;
  children: React.ReactNode;
}> = ({ repo, children }) => {
  const value = useProvideAuth(repo);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
