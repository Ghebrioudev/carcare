import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';

/**
 * Safe-area inset helpers.
 * On Android API < 35 the root layout reserves the system bottom bar strip as a black band
 * outside the app surface (legacy Android layout behavior), so inside the app surface
 * safe-area insets.bottom is 0 (matching legacy Android edge-to-edge layout).
 */
export function useSystemInsets(): { top: number; bottom: number; left: number; right: number } {
  const insets = useSafeAreaInsets();
  const legacyAndroidBottomStrip =
    Platform.OS === 'android' && Number(Platform.Version) < 35;
  return {
    top: insets.top,
    bottom: legacyAndroidBottomStrip ? 0 : insets.bottom,
    left: insets.left,
    right: insets.right,
  };
}

export function useRootBottomStripHeight(): number {
  const insets = useSafeAreaInsets();
  return Platform.OS === 'android' && Number(Platform.Version) < 35
    ? insets.bottom
    : 0;
}
