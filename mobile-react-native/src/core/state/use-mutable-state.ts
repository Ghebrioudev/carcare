import { useCallback, useRef, useState } from 'react';

/**
 * Mutable store state helper for ChangeNotifier ports: keeps a synchronous ref mirror
 * so async sequences read fresh state without stale closures while React receives
 * a new state object per notification.
 */
export function useMutableState<T extends object>(
  initial: T,
): [T, (patch: Partial<T> | ((prev: T) => Partial<T>)) => void, { current: T }] {
  const [state, setState] = useState<T>(initial);
  const ref = useRef<T>(state);
  const update = useCallback(
    (patch: Partial<T> | ((prev: T) => Partial<T>)) => {
      const next =
        typeof patch === 'function'
          ? { ...ref.current, ...(patch as (prev: T) => Partial<T>)(ref.current) }
          : { ...ref.current, ...patch };
      ref.current = next;
      setState(next);
    },
    [],
  );
  return [state, update, ref];
}
