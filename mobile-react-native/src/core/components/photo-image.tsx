import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Image } from 'expo-image';

import { AppIcon } from '@/core/icons/app-icon';
import { AppTheme } from '@/core/theme/theme';

interface PhotoImageProps {
  uri: string;
  cacheKey?: string;
  style: import('react-native').StyleProp<import('react-native').ImageStyle>;
  emptyIconSize?: number;
  emptyIconColor?: string;
}

/** CachedNetworkImage equivalent using expo-image (cacheKey from updatedAt). */
export const PhotoImage: React.FC<PhotoImageProps> = ({
  uri,
  cacheKey,
  style,
  emptyIconSize = 34,
  emptyIconColor = AppTheme.textMuted,
}) => {
  const imageKey = `${uri}|${cacheKey ?? ''}`;
  const [state, setState] = React.useState<{
    key: string;
    failed: boolean;
    loading: boolean;
  }>({ key: '', failed: false, loading: true });
  const { failed, loading } =
    state.key === imageKey
      ? state
      : { failed: false, loading: true };

  if (failed) {
    return (
      <View style={style as import('react-native').ViewStyle}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <AppIcon
            name="directions_car_rounded"
            size={emptyIconSize}
            color={emptyIconColor}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={style as import('react-native').ViewStyle}>
      <Image
        source={{ uri, ...(cacheKey ? { cacheKey } : {}) }}
        contentFit="cover"
        style={{ width: '100%', height: '100%' }}
        onLoadStart={() =>
          setState({ key: imageKey, failed: false, loading: true })
        }
        onLoad={() =>
          setState((prev) =>
            prev.key === imageKey ? { ...prev, loading: false } : prev,
          )
        }
        onError={() =>
          setState({ key: imageKey, failed: true, loading: false })
        }
      />
      {loading ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ActivityIndicator size="small" color={AppTheme.primaryLight} />
        </View>
      ) : null}
    </View>
  );
};
