import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Pressable, View } from 'react-native';
import { usePathname } from 'expo-router';

import { AppText } from '@/core/components/app-text';
import { AppTheme } from '@/core/theme/theme';
import { useSystemInsets } from '@/core/utils/insets';
import { withAlpha } from '@/core/theme/color';

interface SnackOptions {
  backgroundColor?: string;
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
}

interface SnackState {
  id: number;
  text: string;
  opts?: SnackOptions;
}

const SnackContext = createContext<{
  showSnackBar: (text: string, opts?: SnackOptions) => void;
} | null>(null);

export function useSnackBar(): {
  showSnackBar: (text: string, opts?: SnackOptions) => void;
} {
  const ctx = useContext(SnackContext);
  if (!ctx) throw new Error('useSnackBar must be used within SnackBarProvider');
  return ctx;
}

const TAB_PATHS = ['/home', '/vehicles', '/chat', '/reminders', '/profile'];

export const SnackBarProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [snack, setSnack] = useState<SnackState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();
  const insets = useSystemInsets();

  const showSnackBar = useCallback((text: string, opts?: SnackOptions) => {
    if (timer.current) clearTimeout(timer.current);
    setSnack({ id: Date.now(), text, opts });
    timer.current = setTimeout(() => {
      setSnack(null);
    }, opts?.durationMs ?? 4000);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const value = useMemo(() => ({ showSnackBar }), [showSnackBar]);
  const isTab = TAB_PATHS.includes(pathname);
  const bottomOffset = isTab
    ? 102 + insets.bottom
    : Math.max(16, insets.bottom + 16);

  return (
    <SnackContext.Provider value={value}>
      <View style={{ flex: 1 }}>
        {children}
        {snack ? (
          <View
            pointerEvents="box-none"
            style={{
              position: 'absolute',
              left: 16,
              right: 16,
              bottom: bottomOffset,
              zIndex: 9999,
            }}
          >
            <View
              style={{
                backgroundColor: snack.opts?.backgroundColor ?? AppTheme.surface3,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: AppTheme.border,
                paddingHorizontal: 16,
                paddingVertical: 12,
                minHeight: 48,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                shadowColor: '#000000',
                shadowOpacity: 0.4,
                shadowRadius: 12,
                shadowOffset: { width: 0, height: 4 },
              }}
            >
              <AppText
                style={{
                  color: AppTheme.textPrimary,
                  fontSize: 14,
                  flex: 1,
                  lineHeight: 20,
                }}
              >
                {snack.text}
              </AppText>
              {snack.opts?.actionLabel ? (
                <Pressable
                  onPress={() => {
                    snack.opts?.onAction?.();
                    setSnack(null);
                  }}
                  style={{
                    marginLeft: 12,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 6,
                    backgroundColor: withAlpha(AppTheme.primaryLight, 0.12),
                  }}
                >
                  <AppText
                    style={{
                      color: AppTheme.primaryLight,
                      fontWeight: '700',
                      fontSize: 13,
                    }}
                  >
                    {snack.opts.actionLabel}
                  </AppText>
                </Pressable>
              ) : null}
            </View>
          </View>
        ) : null}
      </View>
    </SnackContext.Provider>
  );
};
